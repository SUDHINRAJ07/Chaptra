"use client";

import { Bookmark, BookOpen, Check, FileText, List, Minus, Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { bookTitle, chapterTitle, contents, epubSections, passage } from "./sample";

const outputs = [
  { name: "Print-Ready PDF", short: "PDF", icon: FileText, text: "Fixed pages designed for a specific trim size and print layout.", features: ["Running headers and folios", "Linked contents and bookmarks", "Trim, gutters and mirrored margins"] },
  { name: "Reflowable EPUB 3", short: "EPUB 3", icon: BookOpen, text: "Chapter text that adapts to the reader’s screen and type size.", features: ["Structured chapters and navigation", "Reflowable digital reading layout", "EPUBCheck validation when configured"] },
];
const bookmarkKey = "book-creation-studio:epub-bookmark";

const firstChapter = 1;
type ReadingPosition = { section: number; position: number };

export function Outputs() {
  const [selected, setSelected] = useState(0);
  const [contentsOpen, setContentsOpen] = useState(false);
  const [size, setSize] = useState(15);
  const [section, setSection] = useState(firstChapter);
  const [bookmark, setBookmark] = useState<ReadingPosition | null>(null);
  const pendingPosition = useRef<number | null>(null);
  const readingPage = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const output = outputs[selected];
  const reading = epubSections[section];

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(bookmarkKey);
      if (saved === null) return;
      const stored = JSON.parse(saved) as ReadingPosition | number | null;
      const entry = typeof stored === "number" ? { section: firstChapter, position: stored } : stored;
      if (entry && Number.isInteger(entry.section) && entry.section >= 0 && entry.section < epubSections.length &&
          Number.isFinite(entry.position) && entry.position >= 0 && entry.position <= 1) {
        setBookmark(entry);
      }
    } catch {
      // The reader still supports bookmarks for the current session.
    }
  }, []);

  useLayoutEffect(() => {
    const page = readingPage.current;
    const position = pendingPosition.current;
    if (!page || position === null || contentsOpen) return;
    pendingPosition.current = null;
    page.scrollTop = position * (page.scrollHeight - page.clientHeight);
    page.focus({ preventScroll: true });
  }, [section, contentsOpen]);

  function toggleBookmark() {
    const page = readingPage.current;
    if (!page) return;
    const distance = Math.max(1, page.scrollHeight - page.clientHeight);
    const entry = bookmark === null ? { section, position: Math.max(0, Math.min(1, page.scrollTop / distance)) } : null;
    setBookmark(entry);
    try {
      if (!entry) window.localStorage.removeItem(bookmarkKey);
      else window.localStorage.setItem(bookmarkKey, JSON.stringify(entry));
    } catch {
      // Keep the in-memory bookmark if browser storage is unavailable.
    }
  }

  function goToPosition({ section, position }: ReadingPosition) {
    pendingPosition.current = position;
    setSection(section);
    setContentsOpen(false);
  }

  return <div className="outputs" data-reveal>
    <div className="output-picker" aria-label="Publishing format preview">
      {outputs.map(({ name, icon: Icon, text, features }, index) => <article key={name} className={index === selected ? "output-card active" : "output-card"}>
        <button type="button" aria-pressed={index === selected} aria-controls="output-preview" onClick={() => { setSelected(index); setContentsOpen(false); }}>
          <span className="feature-icon"><Icon size={21} /></span><span>{name}</span><span className="output-radio" aria-hidden="true" />
        </button>
        <p>{text}</p>
        <ul>{features.map((feature) => <li key={feature}><Check size={15} /> {feature}</li>)}</ul>
      </article>)}
    </div>
    <div className="output-stage" id="output-preview">
      <div className="output-top"><span className="demo-label"><output.icon size={15} /> {output.short} SAMPLE</span>
        {selected === 1 && <div className="output-tools" role="group" aria-label="EPUB reading controls">
          <button type="button" className="icon-button" aria-pressed={contentsOpen} aria-label="Toggle EPUB contents" title="Contents" onClick={() => setContentsOpen(!contentsOpen)}><List size={16} /></button>
          <button type="button" className="icon-button" aria-pressed={bookmark !== null} aria-label="Bookmark reading position" title={bookmark === null ? "Bookmark reading position" : "Remove bookmark"} onClick={toggleBookmark}>
            <Bookmark size={16} fill={bookmark === null ? "none" : "currentColor"} />
          </button>
          <button type="button" className="icon-button" aria-label="Decrease reading text size" disabled={size <= 12} onClick={() => setSize(size - 1)}><Minus size={15} /></button>
          <button type="button" className="icon-button" aria-label="Increase reading text size" disabled={size >= 20} onClick={() => setSize(size + 1)}><Plus size={15} /></button>
        </div>}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={selected} className={selected === 0 ? "output-pdf" : "output-epub"}
          initial={reduced ? false : { opacity: 0, y: 9, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduced ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
          {selected === 0 ? <>
            <span className="running-header">{bookTitle}</span>
            <span className="output-chapter-number">I.</span><h4>{chapterTitle}</h4>
            <div>{passage.slice(0, 2).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
            <small className="folio">1</small>
          </> : <>
            <div className="epub-reader-page" ref={readingPage} tabIndex={contentsOpen ? -1 : 0} inert={contentsOpen} role="region" aria-label="EPUB chapter">
              {reading.number && <span className="output-chapter-number">{reading.number}</span>}
              <h4>{reading.title}</h4>
              <div style={{ fontSize: size }}>{reading.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
            </div>
            {contentsOpen && <nav className="epub-reader-contents" aria-label="EPUB contents">
              <h4>Contents</h4>
              {bookmark !== null && <button type="button" onClick={() => goToPosition(bookmark)}><Bookmark size={15} /> Go to bookmark</button>}
              <ol>{contents.map(({ title }, index) => <li key={title}>
                <button type="button" aria-current={index === section ? "location" : undefined} onClick={() => goToPosition({ section: index, position: 0 })}>{title}</button>
              </li>)}</ol>
            </nav>}
          </>}
        </motion.div>
      </AnimatePresence>
    </div>
  </div>;
}
