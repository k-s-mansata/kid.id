"use client";

import React, { useRef, useState } from "react";
import {
  BookOpen,
  CalendarClock,
  ChevronRight,
  FileText,
  FolderOpen,
  HeartPulse,
  IdCard,
  Image as ImageIcon,
  Languages,
  Lock,
  Paperclip,
  Plane,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useKidId } from "@/context/KidIdContext";
import { formatDisplayDate } from "@/lib/data";
import { UI_COPY } from "@/lib/i18n";
import { DocCategory, DocItem } from "@/lib/types";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { DatePicker } from "@/components/ui/DatePicker";
import { useToast } from "@/components/ui/ToastAndConfirm";
import { ScreenHeader } from "@/components/ui/Screen";

const CATEGORY_META: Record<
  string,
  { icon: React.ComponentType<{ className?: string }>; tile: string; text: string }
> = {
  Identity: { icon: IdCard, tile: "", text: "text-[var(--teal-700)]" },
  Medical: { icon: HeartPulse, tile: "icon-tile-coral", text: "text-[var(--coral-600)]" },
  School: { icon: BookOpen, tile: "icon-tile-warning", text: "text-[var(--status-warning)]" },
  Visa: { icon: Plane, tile: "bg-[#eef0fb] text-[#4a55a8]", text: "text-[#4a55a8]" },
  Insurance: { icon: ShieldCheck, tile: "icon-tile-success", text: "text-[var(--status-success)]" },
  Other: { icon: FileText, tile: "icon-tile-neutral", text: "text-[var(--ink-muted)]" },
};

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
    <div className="stagger space-y-4">
      <ScreenHeader
        title={t.heading}
        action={
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            data-guide="docs.add"
            className="btn-primary inline-flex items-center gap-1.5 rounded-full h-10 pl-3 pr-4 text-[13px] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{t.addDocument}</span>
          </button>
        }
      />

      {store.documents.length === 0 ? (
        <div data-guide="docs.list" className="flex flex-col items-center justify-center rounded-[var(--radius-xl)] bg-[var(--bg-surface)] px-6 py-10 text-center border border-dashed border-[var(--border-strong)] space-y-4">
          <span className="icon-tile h-14 w-14 rounded-2xl">
            <FolderOpen className="h-7 w-7" />
          </span>
          <div className="space-y-1.5">
            <p className="text-[15px] font-semibold text-[var(--ink-primary)]">
              No documents saved yet
            </p>
            <p className="text-[13px] text-[var(--ink-muted)] max-w-xs leading-relaxed">
              Add birth certificates, passports, visas, or school records. Everything stays private in this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="btn-primary rounded-full h-11 px-5 text-sm inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add first document</span>
          </button>
        </div>
      ) : (
        <div data-guide="docs.list" className="list-group">
          {store.documents.map((doc, i) => {
            const meta = CATEGORY_META[doc.category] || CATEGORY_META.Other;
            const Icon = meta.icon;
            return (
              <button
                key={doc.id}
                data-guide={i === 0 ? "docs.item" : undefined}
                type="button"
                onClick={() => setDetailDoc(doc)}
                className="list-row items-start cursor-pointer"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className={`icon-tile ${meta.tile}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <span className={`text-[11px] font-bold uppercase tracking-[0.08em] ${meta.text}`}>
                      {t.categories[doc.category] || doc.category}
                    </span>
                    <h3 className="text-[15px] font-semibold leading-snug text-[var(--ink-primary)]">
                      {doc.title}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className="badge badge-neutral">
                        <Languages className="h-3 w-3" />
                        {doc.languages}
                      </span>
                      {doc.expires && (
                        <span className="badge badge-warning">
                          <CalendarClock className="h-3 w-3" />
                          {t.expiresPrefix} {formatDisplayDate(doc.expires, store.lang)}
                        </span>
                      )}
                      {doc.fileName && (
                        <span className="badge badge-teal max-w-[160px]">
                          <Paperclip className="h-3 w-3 shrink-0" />
                          <span className="truncate">{doc.fileName}</span>
                        </span>
                      )}
                    </div>
                    {doc.notes && (
                      <p className="mt-1.5 text-[13px] text-[var(--ink-muted)]">{doc.notes}</p>
                    )}
                  </div>
                </div>
                <ChevronRight className="mt-3 h-4 w-4 shrink-0 text-[var(--ink-faint)]" />
              </button>
            );
          })}
        </div>
      )}

      <p data-guide="docs.privacy" className="flex items-start justify-center gap-2 px-4 pt-1 text-center text-[12px] leading-relaxed text-[var(--ink-subtle)]">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>{t.privacyNote}</span>
      </p>

      {/* Modal 10: Document Detail */}
      <BottomSheet
        open={Boolean(detailDoc)}
        onClose={() => setDetailDoc(null)}
        title={detailDoc?.title || "Document"}
      >
        {detailDoc && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[var(--bg-muted)] p-4 ring-1 ring-inset ring-[var(--border-hairline)] space-y-2">
              <p className="text-[13px] text-[var(--ink-muted)]">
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
                <p className="text-[13px] text-[var(--ink-muted)]">
                  {t.expiresPrefix}:{" "}
                  {formatDisplayDate(detailDoc.expires, store.lang)}
                </p>
              )}
              {detailDoc.notes && (
                <p className="text-[13px] text-[var(--ink-muted)]">
                  {detailDoc.notes}
                </p>
              )}
              {detailDoc.fileName && (
                <p className="text-[13px] font-medium text-[var(--teal-700)]">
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
              className="w-full btn-danger-ghost rounded-2xl h-[52px] text-[15px] inline-flex items-center justify-center gap-2 cursor-pointer"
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
            <label className="field-label">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Birth certificate"
              className="field"
            />
          </div>

          <div>
            <label className="field-label">
              Category
            </label>
            <div className="flex flex-wrap gap-2">
              {DOC_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  data-active={category === cat}
                  className="chip"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="field-label">
                Languages
              </label>
              <input
                type="text"
                value={languages}
                onChange={(e) => setLanguages(e.target.value)}
                placeholder="RU, EN"
                className="field"
              />
            </div>
            <div>
              <DatePicker
                label="Expires"
                value={expires}
                onChange={setExpires}
                placeholder="YYYY-MM-DD"
              />
              <p className="field-hint">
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
              className="btn-secondary rounded-2xl h-12 px-3 text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ImageIcon className="h-[18px] w-[18px] text-[var(--teal-600)]" />
              <span>Gallery</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-secondary rounded-2xl h-12 px-3 text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <FolderOpen className="h-[18px] w-[18px] text-[var(--teal-600)]" />
              <span>Choose file</span>
            </button>
          </div>

          {fileName && (
            <p className="flex items-center gap-2 rounded-xl bg-[var(--teal-25)] ring-1 ring-inset ring-[var(--teal-100)] px-3 py-2.5 text-[13px] font-medium text-[var(--teal-700)]">
              <Paperclip className="h-4 w-4 shrink-0" />
              Attached: {fileName}
            </p>
          )}

          <button
            type="submit"
            className="w-full btn-primary rounded-2xl h-[52px] text-[15px] cursor-pointer"
          >
            Save
          </button>
        </form>
      </BottomSheet>
    </div>
  );
}
