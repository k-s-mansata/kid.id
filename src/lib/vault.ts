/**
 * Encrypted on-device storage for the child data store.
 *
 * The store is sealed with AES-GCM-256 under a key the browser generates as
 * non-extractable: page scripts can use it to encrypt and decrypt, but can never
 * read or export the key material. Key and ciphertext live in IndexedDB, so
 * nothing readable is left in localStorage.
 *
 * Where IndexedDB or Web Crypto is unavailable (very old browsers, some private
 * modes) it falls back to plain localStorage so the app keeps working.
 */

const DB_NAME = "kidid-vault";
const DB_VERSION = 1;
const OBJ = "kv";
const KEY_ID = "store-key";
const DATA_ID = "store";
/** Where the store lived before encryption; migrated and removed on first load. */
const LEGACY_KEY = "kidid_next_store_v1";

interface Sealed {
  iv: Uint8Array<ArrayBuffer>;
  data: ArrayBuffer;
}

function available(): boolean {
  return (
    typeof window !== "undefined" &&
    "indexedDB" in window &&
    typeof crypto !== "undefined" &&
    Boolean(crypto.subtle)
  );
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => req.result.createObjectStore(OBJ);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idb<T>(db: IDBDatabase, mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(OBJ, mode);
    const req = run(tx.objectStore(OBJ));
    tx.oncomplete = () => resolve(req.result as T);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

let dbPromise: Promise<IDBDatabase> | null = null;
let keyPromise: Promise<CryptoKey> | null = null;

function db(): Promise<IDBDatabase> {
  dbPromise ??= openDb();
  return dbPromise;
}

function key(): Promise<CryptoKey> {
  keyPromise ??= (async () => {
    const d = await db();
    const existing = await idb<CryptoKey | undefined>(d, "readonly", (s) => s.get(KEY_ID));
    if (existing) return existing;
    const created = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, [
      "encrypt",
      "decrypt",
    ]);
    await idb(d, "readwrite", (s) => s.put(created, KEY_ID));
    return created;
  })();
  return keyPromise;
}

/** Reads and decrypts the saved store (JSON text), or null when nothing is saved. */
export async function loadVault(): Promise<string | null> {
  if (!available()) return localStorage.getItem(LEGACY_KEY);
  try {
    const sealed = await idb<Sealed | undefined>(await db(), "readonly", (s) => s.get(DATA_ID));
    if (sealed) {
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: sealed.iv }, await key(), sealed.data);
      return new TextDecoder().decode(plain);
    }
    // First run after the update: pick up the old unencrypted copy (re-saved sealed).
    return localStorage.getItem(LEGACY_KEY);
  } catch {
    return localStorage.getItem(LEGACY_KEY);
  }
}

let writeChain: Promise<void> = Promise.resolve();

/** Encrypts and saves the store. Writes are queued so the latest always wins. */
export function saveVault(json: string): Promise<void> {
  writeChain = writeChain.then(async () => {
    if (!available()) {
      localStorage.setItem(LEGACY_KEY, json);
      return;
    }
    try {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const data = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        await key(),
        new TextEncoder().encode(json)
      );
      await idb(await db(), "readwrite", (s) => s.put({ iv, data } satisfies Sealed, DATA_ID));
      localStorage.removeItem(LEGACY_KEY);
    } catch {
      try {
        localStorage.setItem(LEGACY_KEY, json);
      } catch {
        /* storage full or unavailable */
      }
    }
  });
  return writeChain;
}

/** Deletes the sealed store and its key (Profile → delete all data). */
export function clearVault(): Promise<void> {
  writeChain = writeChain.then(async () => {
    localStorage.removeItem(LEGACY_KEY);
    if (!available()) return;
    try {
      (await dbPromise)?.close();
    } catch {
      /* not opened */
    }
    dbPromise = null;
    keyPromise = null;
    await new Promise<void>((resolve) => {
      const req = indexedDB.deleteDatabase(DB_NAME);
      req.onsuccess = req.onerror = req.onblocked = () => resolve();
    });
  });
  return writeChain;
}
