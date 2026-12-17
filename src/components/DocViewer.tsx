import React, { useEffect, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { PERSONAL_INFO } from '../data/resumeData';

export type DocKind = 'resume' | 'deck';

const OPEN_EVENT = 'open-doc-viewer';

interface DocConfig {
  title: string;
  pdf: string;
  downloadName: string;
  pages: string[];
  width: number;
  height: number;
  maxWidthClass: string;
}

const pageList = (folder: string, count: number) =>
  Array.from({ length: count }, (_, i) => `/docs/${folder}/page-${i + 1}.webp`);

const DOCS: Record<DocKind, DocConfig> = {
  resume: {
    title: `${PERSONAL_INFO.name} - Resume`,
    pdf: PERSONAL_INFO.resumePdf,
    downloadName: 'Ketan-Yadav-Resume.pdf',
    pages: pageList('resume', 2),
    width: 1275,
    height: 1650,
    maxWidthClass: 'max-w-3xl',
  },
  deck: {
    title: `${PERSONAL_INFO.name} - RGM Profile`,
    pdf: PERSONAL_INFO.profileDeckPdf,
    downloadName: 'Ketan-Yadav-RGM-Profile.pdf',
    pages: pageList('rgm-profile', 7),
    width: 1600,
    height: 900,
    maxWidthClass: 'max-w-5xl',
  },
};

/** Open the on-site viewer for the resume or the RGM profile deck. */
export function openDoc(kind: DocKind) {
  window.dispatchEvent(new CustomEvent<DocKind>(OPEN_EVENT, { detail: kind }));
}

/**
 * Click handler for a link whose href is the PDF: opens the viewer instead,
 * but leaves ctrl/cmd/middle clicks alone so "open in new tab" still works.
 */
export function viewDoc(kind: DocKind) {
  return (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openDoc(kind);
  };
}

export const DocViewer: React.FC = () => {
  const [kind, setKind] = useState<DocKind | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onOpen = (e: Event) => setKind((e as CustomEvent<DocKind>).detail);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!kind) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setKind(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [kind]);

  if (!kind) return null;
  const doc = DOCS[kind];

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-slate-900/95 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={doc.title}
      id="doc-viewer"
    >
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-white/10 text-white">
        <h2 className="text-sm sm:text-base font-semibold truncate">{doc.title}</h2>
        <button
          ref={closeRef}
          onClick={() => setKind(null)}
          className="inline-flex items-center justify-center w-10 h-10 rounded-full hover:bg-white/10 transition-colors"
          aria-label="Close viewer"
          id="doc-viewer-close"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Pages */}
      <div
        className="flex-1 overflow-y-auto overscroll-contain px-3 sm:px-6 py-4 sm:py-6"
        onClick={(e) => {
          if (e.target === e.currentTarget) setKind(null);
        }}
      >
        <div className={`mx-auto ${doc.maxWidthClass} space-y-4 sm:space-y-6 pb-24`}>
          {doc.pages.map((src, i) => (
            <img
              key={src}
              src={src}
              alt={`${doc.title}, page ${i + 1} of ${doc.pages.length}`}
              width={doc.width}
              height={doc.height}
              loading={i < 2 ? 'eager' : 'lazy'}
              decoding="async"
              className="w-full h-auto rounded-lg shadow-2xl bg-white select-none"
              draggable={false}
            />
          ))}
        </div>
      </div>

      {/* Floating download button */}
      <a
        href={doc.pdf}
        download={doc.downloadName}
        className="fixed z-[101] bottom-5 right-5 sm:bottom-8 sm:right-8 inline-flex items-center gap-2 px-5 py-3 rounded-full font-semibold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-xl shadow-blue-900/40 transition-all hover:scale-[1.03] active:scale-[0.98]"
        id="doc-viewer-download"
      >
        <Download className="w-4 h-4" />
        <span>Download PDF</span>
      </a>
    </div>
  );
};
