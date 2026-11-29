"use client";

import React, { useRef, useState } from "react";
import {
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Plus,
  Trash2,
} from "lucide-react";
import { useKidId } from "@/context/KidIdContext";
import { formatDisplayDate } from "@/lib/data";
import { UI_COPY } from "@/lib/i18n";
import { DocCategory, DocItem } from "@/lib/types";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { DatePicker } from "@/components/ui/DatePicker";
import { useToast } from "@/components/ui/ToastAndConfirm";

const DOC_CATEGORIES: DocCategory[] = [
  "Identity",
  "Medical",
  "School",
  "Visa",
  "Insurance",
  "Other",
];

export function DocsScreen() {
  const { store, addDocument, deleteDocument } = useKidId();
  const { showToast, showConfirm } = useToast();
  const t = UI_COPY[store.lang].docs;

  const [detailDoc, setDetailDoc] = useState<DocItem | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<DocCategory>("Identity");
  const [languages, setLanguages] = useState("EN");
  const [expires, setExpires] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileDataUrl, setFileDataUrl] = useState("");

  const galleryInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setFileDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    showToast(`Attached ${file.name}`, "info");
  };

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast("Please enter a document title", "warning");
      return;
    }
    addDocument({
      title: title.trim(),
      category,
      languages: languages.trim() || "EN",
      expires,
      fileName: fileName || undefined,
      fileDataUrl: fileDataUrl || undefined,
    });
    setTitle("");
    setCategory("Identity");
    setLanguages("EN");
    setExpires("");
    setFileName("");
    setFileDataUrl("");
    setAddOpen(false);
    showToast("Document saved locally", "success");
  };

  const handleDeleteDoc = async () => {
    if (!detailDoc) return;
    const confirmed = await showConfirm({
      title: `Delete "${detailDoc.title}"?`,
      description:
        "Are you sure you want to delete this document? This cannot be undone.",
      confirmLabel: "Delete",
      destructive: true,
    });
    if (confirmed) {
      deleteDocument(detailDoc.id);
      setDetailDoc(null);
      showToast("Document deleted", "info");
    }
  };

  return (
    <div className="animate-screen-enter space-y-4 pb-8">
      <div className="flex items-center justify-between pt-1">
        <h1 className="font-editorial text-2xl font-medium text-[var(--ink-primary)]">
          {t.heading}
        </h1>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="shrink-0 btn-primary rounded-full px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{t.addDocument}</span>
        </button>
      </div>

      {/* Document Cards or Empty State */}
      {store.documents.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl bg-[var(--bg-surface)] p-8 text-center border border-dashed border-[var(--border-hairline)] space-y-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-primary)] shadow-xs">
            <FileText className="h-6 w-6" />
          </span>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[var(--ink-primary)]">
              No documents saved yet
            </p>
            <p className="text-xs text-[var(--ink-muted)] max-w-xs leading-relaxed">
              Add birth certificates, passports, visas, or school records. Everything stays private in this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="btn-primary rounded-xl px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer mt-1"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add first document</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {store.documents.map((doc) => (
            <button
              key={doc.id}
              type="button"
              onClick={() => setDetailDoc(doc)}
              className="w-full text-left flex items-start justify-between gap-3 rounded-2xl bg-[var(--bg-surface)] p-4 border border-[var(--border-hairline)] shadow-xs hover:border-[var(--accent-primary)]/40 transition-colors cursor-pointer"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                  <FileText className="h-4 w-4" />
                </span>
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                    {t.categories[doc.category] || doc.category}
                  </span>
                  <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                    {doc.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                    {doc.languages}
                    {doc.notes ? ` · ${doc.notes}` : ""}
                    {doc.expires
                      ? ` · ${t.expiresPrefix} ${formatDisplayDate(
                          doc.expires,
                          store.lang
                        )}`
                      : ""}
                    {doc.fileName ? ` · ${doc.fileName}` : ""}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      <p className="text-center text-[11px] leading-relaxed text-[var(--ink-subtle)] px-2 pt-2">
        {t.privacyNote}
      </p>

      {/* Modal 10: Document Detail */}
      <BottomSheet
        open={Boolean(detailDoc)}
        onClose={() => setDetailDoc(null)}
        title={detailDoc?.title || "Document"}
      >
        {detailDoc && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[var(--bg-paper)] p-4 border border-[var(--border-hairline)] space-y-1.5">
              <p className="text-xs text-[var(--ink-muted)]">
                Category:{" "}
                <strong className="text-[var(--ink-primary)]">
                  {t.categories[detailDoc.category] || detailDoc.category}
                </strong>{" "}
                · Languages:{" "}
                <strong className="text-[var(--ink-primary)]">
                  {detailDoc.languages}
                </strong>
              </p>
              {detailDoc.expires && (
                <p className="text-xs text-[var(--ink-muted)]">
                  {t.expiresPrefix}:{" "}
                  {formatDisplayDate(detailDoc.expires, store.lang)}
                </p>
              )}
              {detailDoc.notes && (
                <p className="text-xs text-[var(--ink-muted)]">
                  {detailDoc.notes}
                </p>
              )}
              {detailDoc.fileName && (
                <p className="text-xs font-mono text-[var(--accent-primary)]">
                  File: {detailDoc.fileName}
                </p>
              )}
            </div>

            {detailDoc.fileDataUrl &&
              detailDoc.fileDataUrl.startsWith("data:image") && (
                <img
                  src={detailDoc.fileDataUrl}
                  alt={detailDoc.title}
                  className="w-full rounded-2xl border border-[var(--border-hairline)] object-contain max-h-64"
                />
              )}

            <button
              type="button"
              onClick={handleDeleteDoc}
              className="w-full btn-coral rounded-2xl py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </BottomSheet>

      {/* Modal 11: Add Document */}
      <BottomSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add document"
      >
        <form onSubmit={handleSaveDoc} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Birth certificate"
              className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {DOC_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                    category === cat
                      ? "bg-[var(--bg-deep)] text-white border-[var(--bg-deep)]"
                      : "bg-[var(--bg-paper)] text-[var(--ink-body)] border-[var(--border-hairline)]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                Languages
              </label>
              <input
                type="text"
                value={languages}
                onChange={(e) => setLanguages(e.target.value)}
                placeholder="RU, EN"
                className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <DatePicker
                label="Expires"
                value={expires}
                onChange={setExpires}
                placeholder="YYYY-MM-DD"
              />
              <p className="mt-1 text-[10px] text-[var(--ink-subtle)]">
                Optional expiry date
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              onChange={handleFilePick}
              className="hidden"
            />
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFilePick}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="btn-secondary rounded-xl py-2.5 px-3 text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ImageIcon className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>Gallery</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-secondary rounded-xl py-2.5 px-3 text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <FolderOpen className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>Choose file</span>
            </button>
          </div>

          {fileName && (
            <p className="text-xs font-mono text-[var(--accent-primary)]">
              Attached: {fileName}
            </p>
          )}

          <button
            type="submit"
            className="w-full btn-primary rounded-2xl py-3 text-sm font-semibold cursor-pointer"
          >
            Save
          </button>
        </form>
      </BottomSheet>
    </div>
  );
}
