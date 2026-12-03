"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  ActivityLogEntry,
  AppLang,
  ChildProfile,
  CountryCode,
  DocItem,
  EmergencyCard,
  GrowthMeasurement,
  KidIdStore,
  MedicineItem,
  TrustedPerson,
  VaccineRecord,
} from "@/lib/types";
import {
  createDemoStore,
  EMPTY_EMERGENCY_CARD,
  NATIONAL_SCHEDULES,
  PRELOADED_MEDICINES,
  getAgeMonths,
  normalizeVaccineKey,
} from "@/lib/data";
import { clearVault, loadVault, saveVault } from "@/lib/vault";


const EMPTY_STORE: KidIdStore = {
  lang: "en",
  profile: null,
  vaccines: [],
  emergencyCard: EMPTY_EMERGENCY_CARD,
  trustedCircle: [],
  medicines: PRELOADED_MEDICINES,
  documents: [],
  growth: [],
  activityLog: [],
};

interface KidIdContextValue {
  store: KidIdStore;
  hydrated: boolean;
  setLang: (lang: AppLang) => void;
  createProfile: (profile: ChildProfile) => void;
  updateProfile: (patch: Partial<ChildProfile>) => void;
  loadDemoData: (requireReconfirm?: boolean) => void;
  confirmConsentReconfirm: () => void;
  addVaccine: (v: Omit<VaccineRecord, "id">) => void;
  addVaccinesBatch: (items: Array<Omit<VaccineRecord, "id">>) => void;
  updateVaccine: (id: string, patch: Partial<VaccineRecord>) => void;
  deleteVaccine: (id: string) => void;
  fillFromSchedule: (country: CountryCode) => number;
  updateEmergencyCard: (patch: Partial<EmergencyCard>) => void;
  addTrustedPerson: (p: Omit<TrustedPerson, "id">) => void;
  removeTrustedPerson: (id: string) => void;
  addMedicine: (m: Omit<MedicineItem, "id">) => void;
  addDocument: (d: Omit<DocItem, "id">) => void;
  deleteDocument: (id: string) => void;
  addGrowth: (g: Omit<GrowthMeasurement, "id">) => void;
  restoreStore: (restored: KidIdStore) => void;
  deleteAllData: () => void;
  logActivity: (action: string) => void;
}

const KidIdContext = createContext<KidIdContextValue | null>(null);

export function KidIdProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<KidIdStore>(EMPTY_STORE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadVault()
      .then((raw) => {
        if (cancelled || !raw) return;
        const parsed = JSON.parse(raw) as KidIdStore;
        setStore({
          ...EMPTY_STORE,
          ...parsed,
          medicines:
            parsed.medicines && parsed.medicines.length > 0
              ? parsed.medicines
              : PRELOADED_MEDICINES,
        });
      })
      .catch(() => {
        // Ignore corrupt storage
      })
      .finally(() => {
        if (!cancelled) setHydrated(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep <html lang> in step so screen readers and shared UI use the right language.
  useEffect(() => {
    document.documentElement.lang = store.lang;
    return () => {
      document.documentElement.lang = "en";
    };
  }, [store.lang]);

  useEffect(() => {
    if (!hydrated) return;
    // Encrypted at rest (AES-GCM, non-extractable device key); see lib/vault.
    void saveVault(JSON.stringify(store));
  }, [store, hydrated]);

  const appendLog = (prev: ActivityLogEntry[], action: string): ActivityLogEntry[] => [
    {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: new Date().toISOString(),
      action,
    },
    ...prev,
  ];

  const logActivity = useCallback((action: string) => {
    setStore((prev) => ({
      ...prev,
      activityLog: appendLog(prev.activityLog, action),
    }));
  }, []);

  const setLang = useCallback((lang: AppLang) => {
    setStore((prev) => ({ ...prev, lang }));
  }, []);

  const createProfile = useCallback((profile: ChildProfile) => {
    setStore((prev) => ({
      ...prev,
      profile: {
        ...profile,
        consentRecordedAt: new Date().toISOString().slice(0, 10),
        consentVersion: "v2026-11-11",
      },
      activityLog: appendLog(prev.activityLog, "Consent given"),
    }));
  }, []);

  const updateProfile = useCallback((patch: Partial<ChildProfile>) => {
    setStore((prev) => ({
      ...prev,
      profile: prev.profile ? { ...prev.profile, ...patch } : null,
    }));
  }, []);

  const loadDemoData = useCallback((requireReconfirm = false) => {
    setStore((prev) => {
      const demo = createDemoStore(prev.lang);
      if (requireReconfirm && demo.profile) {
        demo.profile.needsConsentReconfirm = true;
      }
      return { ...demo, lang: prev.lang };
    });
  }, []);

  const confirmConsentReconfirm = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      profile: prev.profile
        ? {
            ...prev.profile,
            needsConsentReconfirm: false,
            consentRecordedAt: new Date().toISOString().slice(0, 10),
          }
        : null,
      activityLog: appendLog(prev.activityLog, "Consent re-confirmed"),
    }));
  }, []);

  const addVaccine = useCallback((v: Omit<VaccineRecord, "id">) => {
    setStore((prev) => ({
      ...prev,
      vaccines: [
        { ...v, id: `v-${Date.now()}-${Math.random().toString(36).slice(2, 5)}` },
        ...prev.vaccines,
      ],
    }));
  }, []);

  const addVaccinesBatch = useCallback((items: Array<Omit<VaccineRecord, "id">>) => {
    setStore((prev) => ({
      ...prev,
      vaccines: [
        ...items.map((v, idx) => ({
          ...v,
          id: `v-${Date.now()}-${idx}`,
        })),
        ...prev.vaccines,
      ],
    }));
  }, []);

  const updateVaccine = useCallback((id: string, patch: Partial<VaccineRecord>) => {
    setStore((prev) => ({
      ...prev,
      vaccines: prev.vaccines.map((v) => (v.id === id ? { ...v, ...patch } : v)),
    }));
  }, []);

  const deleteVaccine = useCallback((id: string) => {
    setStore((prev) => ({
      ...prev,
      vaccines: prev.vaccines.filter((v) => v.id !== id),
    }));
  }, []);

  const fillFromSchedule = useCallback(
    (country: CountryCode): number => {
      const schedule = NATIONAL_SCHEDULES[country] || [];
      const dob = store.profile?.dob || "2024-09-14";
      const ageMonths = getAgeMonths(dob);
      const birthDate = new Date(`${dob}T00:00:00`);

      const newItems: VaccineRecord[] = [];
      for (const s of schedule) {
        const sKey = normalizeVaccineKey(s.vaccine);
        const exists = store.vaccines.some(
          (v) =>
            normalizeVaccineKey(v.vaccine) === sKey &&
            v.dose.toLowerCase() === s.dose.toLowerCase()
        );
        if (!exists) {
          const dueDate = new Date(birthDate);
          dueDate.setMonth(dueDate.getMonth() + Math.round(s.dueMonths));
          const isOverdue = s.dueMonths <= ageMonths;
          newItems.push({
            id: `sched-${country}-${sKey}-${s.dose}-${Date.now()}-${newItems.length}`,
            vaccine: s.vaccine,
            dose: s.dose,
            date: dueDate.toISOString().slice(0, 10),
            status: isOverdue ? "overdue" : "due",
            clinic: "",
            batch: "",
            country,
            fromSchedule: true,
          });
        }
      }

      if (newItems.length > 0) {
        setStore((prev) => ({
          ...prev,
          vaccines: [...prev.vaccines, ...newItems],
        }));
      }
      return newItems.length;
    },
    [store.profile?.dob, store.vaccines]
  );

  const updateEmergencyCard = useCallback((patch: Partial<EmergencyCard>) => {
    setStore((prev) => ({
      ...prev,
      emergencyCard: { ...prev.emergencyCard, ...patch },
    }));
  }, []);

  const addTrustedPerson = useCallback((p: Omit<TrustedPerson, "id">) => {
    setStore((prev) => ({
      ...prev,
      trustedCircle: [
        ...prev.trustedCircle,
        { ...p, id: `tc-${Date.now()}` },
      ],
    }));
  }, []);

  const removeTrustedPerson = useCallback((id: string) => {
    setStore((prev) => ({
      ...prev,
      trustedCircle: prev.trustedCircle.filter((t) => t.id !== id),
    }));
  }, []);

  const addMedicine = useCallback((m: Omit<MedicineItem, "id">) => {
    setStore((prev) => ({
      ...prev,
      medicines: [{ ...m, id: `med-${Date.now()}` }, ...prev.medicines],
    }));
  }, []);

  const addDocument = useCallback((d: Omit<DocItem, "id">) => {
    setStore((prev) => ({
      ...prev,
      documents: [{ ...d, id: `doc-${Date.now()}` }, ...prev.documents],
    }));
  }, []);

  const deleteDocument = useCallback((id: string) => {
    setStore((prev) => ({
      ...prev,
      documents: prev.documents.filter((d) => d.id !== id),
    }));
  }, []);

  const addGrowth = useCallback((g: Omit<GrowthMeasurement, "id">) => {
    setStore((prev) => ({
      ...prev,
      growth: [
        { ...g, id: `g-${Date.now()}` },
        ...prev.growth,
      ].sort((a, b) => b.date.localeCompare(a.date)),
    }));
  }, []);

  const restoreStore = useCallback((restored: KidIdStore) => {
    setStore({
      ...EMPTY_STORE,
      ...restored,
      medicines:
        restored.medicines && restored.medicines.length > 0
          ? restored.medicines
          : PRELOADED_MEDICINES,
    });
  }, []);

  const deleteAllData = useCallback(() => {
    // Wipe the sealed store and its key; the empty store is then saved under a new key.
    void clearVault();
    setStore(EMPTY_STORE);
  }, []);

  return (
    <KidIdContext.Provider
      value={{
        store,
        hydrated,
        setLang,
        createProfile,
        updateProfile,
        loadDemoData,
        confirmConsentReconfirm,
        addVaccine,
        addVaccinesBatch,
        updateVaccine,
        deleteVaccine,
        fillFromSchedule,
        updateEmergencyCard,
        addTrustedPerson,
        removeTrustedPerson,
        addMedicine,
        addDocument,
        deleteDocument,
        addGrowth,
        restoreStore,
        deleteAllData,
        logActivity,
      }}
    >
      {children}
    </KidIdContext.Provider>
  );
}

/** Current UI language; "en" outside the app (e.g. on the landing page). */
export function useAppLang(): AppLang {
  return useContext(KidIdContext)?.store.lang ?? "en";
}

export function useKidId() {
  const ctx = useContext(KidIdContext);
  if (!ctx) throw new Error("useKidId must be used within KidIdProvider");
  return ctx;
}
