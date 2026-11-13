"use client";

import { ArrowLeft, ArrowRight, BookOpen, FileText } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { bookTitle, chapterTitle, contents, passage } from "./sample";

const pages = [
  { name: "Half title", content: <div className="paper-title"><h4>{bookTitle}</h4></div> },
  { name: "Title page", content: <div className="paper-title"><small>A NOVEL</small><h4>{bookTitle}</h4><span>Elena Rowan</span><i /><small>GENTIZE EDITIONS</small></div> },
  { name: "Copyright", content: <div className="paper-copyright"><p>{bookTitle}</p><p>Fictional sample manuscript by Elena Rowan.</p><p>Gentize Editions<br />Demonstration edition</p></div> },
  { name: "Contents", content: <div className="paper-toc"><h4>Contents</h4>{contents.map((entry) => <p className="toc-entry" key={entry.title}><span>{entry.title}</span><i /><span>{entry.folio}</span></p>)}</div> },
  { name: "Chapter opening", content: <div className="paper-chapter"><span>I.</span><h4>{chapterTitle}</h4><p>{passage[0]}</p><p>{passage[1]}</p><small className="folio">1</small></div> },
  { name: "Running headers & folios", content: <div className="paper-body"><small className="running-header">THE QUIET BETWEEN</small><p>{passage[2]}</p><p>Beyond the breakwater, the ferry was already turning. Mara held the envelope flat against her knee until the engine faded into the weather.</p><small className="folio">2</small></div> },
];

function PageCorner({ edge, onTurn }: { edge: "left" | "right"; onTurn: () => void }) {
  const reduced = useReducedMotion();
  return <motion.button type="button" className={"page-corner corner-" + edge} aria-label={edge === "left" ? "Turn to previous page" : "Turn to next page"}
      drag={reduced ? false : "x"} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.4} dragMomentum={false}
      onDragEnd={(_, info) => { if (edge === "left" ? info.offset.x > 24 : info.offset.x < -24) onTurn(); }}
      onClick={onTurn}><span /></motion.button>;
}

export function BookPreview() {
  const [page, setPage] = useState(4);
  const [mode, setMode] = useState<"single" | "spread">("spread");
  const [preset, setPreset] = useState("classic");
  const [direction, setDirection] = useState(1);
  const reduced = useReducedMotion();
  const start = mode === "single" ? page : Math.floor(page / 2) * 2;
  const visible = mode === "single" ? [pages[start]] : pages.slice(start, start + 2);
  const step = mode === "single" ? 1 : 2;
  const canPrev = start > 0;
  const canNext = start + step < pages.length;

  function go(index: number) {
    if (index < 0 || index >= pages.length || index === page) return;
    setDirection(index > page ? 1 : -1);
    setPage(index);
  }

  return <div className="preview-ui" data-reveal>
    <div className="preview-toolbar">
      <span className="demo-label"><BookOpen size={15} /> SAMPLE BOOK</span>
      <label className="preset-label">Layout <select value={preset} onChange={(event) => setPreset(event.target.value)}>
        <option value="classic">Classic Book</option><option value="modern">Modern Book</option><option value="novel">Novel / Story Book</option>
      </select></label>
      <div className="segmented" aria-label="Page view">
        <button type="button" aria-pressed={mode === "single"} onClick={() => setMode("single")}><FileText size={15} /> Single</button>
        <button type="button" aria-pressed={mode === "spread"} onClick={() => setMode("spread")}><BookOpen size={15} /> Facing</button>
      </div>
    </div>
    <div className={"preview-stage layout-" + preset} aria-label="Book page preview" onKeyDown={(event) => {
      if (event.target !== event.currentTarget) return;
      if (event.key === "ArrowLeft" && canPrev) { event.preventDefault(); go(start - step); }
      if (event.key === "ArrowRight" && canNext) { event.preventDefault(); go(start + step); }
    }} tabIndex={0}>
      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div className={"preview-pages view-" + mode} key={mode + "-" + start} custom={direction}
          variants={{
            start: (dir: number) => ({ rotateY: reduced ? 0 : dir * 26, opacity: reduced ? 1 : 0.55 }),
            shown: { rotateY: 0, opacity: 1 },
            end: (dir: number) => ({ rotateY: reduced ? 0 : dir * -27, opacity: reduced ? 1 : 0.55 }),
          }} initial="start" animate="shown" exit="end" transition={{ duration: reduced ? 0 : 0.18 }}>
          {visible.map(({ name, content }, index) => {
            const left = index === 0 && mode === "spread";
            return <div className={"preview-paper paper-" + (left ? "left" : "right")} key={name}>
              {content}
              {(left || mode === "single") && canPrev && <PageCorner edge="left" onTurn={() => go(start - step)} />}
              {!left && canNext && <PageCorner edge="right" onTurn={() => go(start + step)} />}
            </div>;
          })}
        </motion.div>
      </AnimatePresence>
    </div>
    <div className="preview-footer">
      <label>Jump to <select value={page} onChange={(event) => go(Number(event.target.value))}>{pages.map(({ name }, index) => <option key={name} value={index}>{name}</option>)}</select></label>
      <p aria-live="polite">{mode === "single" ? start + 1 : (start + 1) + "–" + (start + 2)} / {pages.length}</p>
      <div className="preview-arrows">
        <button className="icon-button" type="button" onClick={() => go(start - step)} disabled={!canPrev} aria-label="Previous preview page"><ArrowLeft size={18} /></button>
        <button className="icon-button" type="button" onClick={() => go(start + step)} disabled={!canNext} aria-label="Next preview page"><ArrowRight size={18} /></button>
      </div>
    </div>
  </div>;
}
