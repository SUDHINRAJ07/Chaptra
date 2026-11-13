"use client";

import { BookOpen, Check, FileText, List, Minus, Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { bookTitle, chapterTitle, contents, passage } from "./sample";

const outputs = [
  { name: "Print-Ready PDF", short: "PDF", icon: FileText, text: "Fixed pages designed for a specific trim size and print layout.", features: ["Running headers and folios", "Linked contents and bookmarks", "Trim, gutters and mirrored margins"] },
  { name: "Reflowable EPUB 3", short: "EPUB 3", icon: BookOpen, text: "Chapter text that adapts to the reader’s screen and type size.", features: ["Structured chapters and navigation", "Reflowable digital reading layout", "EPUBCheck validation when configured"] },
];

export function Outputs() {
  const [selected, setSelected] = useState(0);
  const [contentsOpen, setContentsOpen] = useState(false);
  const [size, setSize] = useState(15);
  const reduced = useReducedMotion();
  const output = outputs[selected];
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
        {selected === 1 && <div className="output-tools">
          <button type="button" className="icon-button" aria-pressed={contentsOpen} aria-label="Toggle EPUB contents" onClick={() => setContentsOpen(!contentsOpen)}><List size={16} /></button>
          <button type="button" className="icon-button" aria-label="Decrease reading text size" disabled={size <= 12} onClick={() => setSize(size - 1)}><Minus size={15} /></button>
          <button type="button" className="icon-button" aria-label="Increase reading text size" disabled={size >= 20} onClick={() => setSize(size + 1)}><Plus size={15} /></button>
        </div>}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={selected} className={selected === 0 ? "output-pdf" : "output-epub"}
          initial={reduced ? false : { opacity: 0, y: 9, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduced ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
          {selected === 0 && <span className="running-header">{bookTitle}</span>}
          {contentsOpen ? <><h4>Contents</h4>{contents.map(({ title }) => <p key={title}>{title}</p>)}</> : <>
            <span className="output-chapter-number">I.</span><h4>{chapterTitle}</h4>
            <div style={selected ? { fontSize: size } : undefined}>{passage.slice(0, 2).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
          </>}
          {selected === 0 && <small className="folio">1</small>}
        </motion.div>
      </AnimatePresence>
    </div>
  </div>;
}
