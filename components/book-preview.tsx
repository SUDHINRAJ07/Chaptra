"use client";

import { ArrowLeft, ArrowRight, BookOpen, FileText } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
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

type TurnState = { id: number; from: number; to: number; direction: number };

export function BookPreview() {
  const [page, setPage] = useState(4);
  const [mode, setMode] = useState<"single" | "spread">("spread");
  const [preset, setPreset] = useState("classic");
  const [turn, setTurn] = useState<TurnState | null>(null);
  const turnSeq = useRef(0);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (window.matchMedia("(max-width: 660px)").matches) {
      setMode("single");
    }
  }, []);

  const start = mode === "single" ? page : Math.floor(page / 2) * 2;
  const visible = mode === "single" ? [pages[start]] : pages.slice(start, start + 2);
  const step = mode === "single" ? 1 : 2;
  const canPrev = start > 0;
  const canNext = start + step < pages.length;

  function go(index: number) {
    if (index < 0 || index >= pages.length || index === page) return;
    const target = mode === "single" ? index : Math.floor(index / 2) * 2;
    if (!reduced && target !== start) {
      turnSeq.current += 1;
      setTurn({ id: turnSeq.current, from: start, to: target, direction: target > start ? 1 : -1 });
    } else {
      setTurn(null);
    }
    setPage(index);
  }

  function finishTurn(id: number) {
    setTurn((current) => (current?.id === id ? null : current));
  }

  return <div className="preview-ui" data-reveal>
    <div className="preview-toolbar">
      <span className="demo-label"><BookOpen size={15} /> SAMPLE BOOK</span>
      <label className="preset-label">Layout <select value={preset} onChange={(event) => setPreset(event.target.value)}>
        <option value="classic">Classic Book</option><option value="modern">Modern Book</option><option value="novel">Novel / Story Book</option>
      </select></label>
      <div className="segmented" aria-label="Page view">
        <button type="button" aria-pressed={mode === "single"} onClick={() => { setTurn(null); setMode("single"); }}><FileText size={15} /> Single</button>
        <button type="button" aria-pressed={mode === "spread"} onClick={() => { setTurn(null); setMode("spread"); }}><BookOpen size={15} /> Facing</button>
      </div>
    </div>
    <div className={"preview-stage layout-" + preset} aria-label="Book page preview" onKeyDown={(event) => {
      if (event.target !== event.currentTarget) return;
      if (event.key === "ArrowLeft" && canPrev) { event.preventDefault(); go(start - step); }
      if (event.key === "ArrowRight" && canNext) { event.preventDefault(); go(start + step); }
    }} tabIndex={0}>
      <div className={"preview-pages view-" + mode + (turn ? " is-turning" : "")}
        onPointerDown={(event) => {
          swipeStart.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={(event) => {
          const origin = swipeStart.current;
          swipeStart.current = null;
          if (!origin || (event.target as Element).closest("button")) return;
          const dx = event.clientX - origin.x;
          const dy = event.clientY - origin.y;
          if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            if (dx < 0 && canNext) go(start + step);
            else if (dx > 0 && canPrev) go(start - step);
          }
        }}
        onPointerCancel={() => { swipeStart.current = null; }}>
        {mode === "single" ? (
          turn ? (
            turn.direction > 0 ? <>
              <motion.div className="preview-paper paper-right" key={"in-" + turn.id}
                initial={reduced ? false : { scale: 0.96, x: 16, opacity: 0.45 }}
                animate={{ scale: 1, x: 0, opacity: 1 }}
                transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}>
                {pages[turn.to].content}
                {canPrev && <PageCorner edge="left" onTurn={() => go(start - step)} />}
                {canNext && <PageCorner edge="right" onTurn={() => go(start + step)} />}
                <motion.span className="preview-single-shadow" aria-hidden="true"
                  initial={{ opacity: 0.3 }} animate={{ opacity: 0 }}
                  transition={{ duration: 0.52, ease: "easeOut" }} />
              </motion.div>
              <motion.div className="preview-paper preview-single-peel" key={"out-" + turn.id}
                initial={{ rotateY: 0, x: "0%", y: 0, rotateZ: 0, scale: 1, opacity: 1 }}
                animate={{ rotateY: -36, x: "-46%", y: -6, rotateZ: -1.6, scale: 0.95, opacity: 0 }}
                transition={{ duration: 0.56, ease: [0.32, 0.08, 0.24, 1] }}
                onAnimationComplete={() => finishTurn(turn.id)}>
                {pages[turn.from].content}
                <motion.span className="preview-peel-sheen" aria-hidden="true"
                  initial={{ opacity: 0 }} animate={{ opacity: [0, 0.22, 0] }}
                  transition={{ duration: 0.56, times: [0, 0.45, 1] }} />
              </motion.div>
            </> : <>
              <motion.div className="preview-paper paper-right" key={"base-" + turn.id}
                initial={{ scale: 1, x: 0, opacity: 1 }}
                animate={{ scale: 0.96, x: 16, opacity: 0.3 }}
                transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}>
                {pages[turn.from].content}
              </motion.div>
              <motion.div className="preview-paper preview-single-peel" key={"back-" + turn.id}
                initial={{ rotateY: -32, x: "-42%", y: -6, rotateZ: -1.4, scale: 0.95, opacity: 0 }}
                animate={{ rotateY: 0, x: "0%", y: 0, rotateZ: 0, scale: 1, opacity: 1 }}
                transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
                onAnimationComplete={() => finishTurn(turn.id)}>
                {pages[turn.to].content}
                {canPrev && <PageCorner edge="left" onTurn={() => go(start - step)} />}
                {canNext && <PageCorner edge="right" onTurn={() => go(start + step)} />}
              </motion.div>
            </>
          ) : (
            <div className="preview-paper paper-right" key={visible[0].name}>
              {visible[0].content}
              {canPrev && <PageCorner edge="left" onTurn={() => go(start - step)} />}
              {canNext && <PageCorner edge="right" onTurn={() => go(start + step)} />}
            </div>
          )
        ) : <>
          {visible.map(({ name, content }, index) => {
            const left = index === 0;
            return <div className={"preview-paper paper-" + (left ? "left" : "right")} key={name}>
              {content}
              {left && canPrev && <PageCorner edge="left" onTurn={() => go(start - step)} />}
              {!left && canNext && <PageCorner edge="right" onTurn={() => go(start + step)} />}
            </div>;
          })}
          {turn && <>
            <motion.div className={"preview-paper preview-turn-hold paper-" + (turn.direction > 0 ? "left" : "right")}
              key={"hold-" + turn.id}
              initial={{ opacity: 1 }} animate={{ opacity: [1, 1, 0, 0] }}
              transition={{ duration: 0.78, times: [0, 0.49, 0.5, 1] }}>
              {pages[turn.from + (turn.direction > 0 ? 0 : 1)].content}
            </motion.div>
            <motion.span className={"preview-turn-cast cast-" + (turn.direction > 0 ? "right" : "left")}
              key={"cast-" + turn.id} aria-hidden="true"
              initial={{ opacity: 0.34 }} animate={{ opacity: [0.34, 0.24, 0] }}
              transition={{ duration: 0.78, times: [0, 0.5, 1], ease: "easeOut" }} />
            <motion.div className={"preview-turn-leaf turn-" + (turn.direction > 0 ? "forward" : "backward")}
              key={"leaf-" + turn.id}
              initial={{ rotateY: 0 }} animate={{ rotateY: turn.direction > 0 ? -180 : 180 }}
              transition={{ duration: 0.78, ease: [0.32, 0.08, 0.2, 1] }}
              onAnimationComplete={() => finishTurn(turn.id)}>
              <div className="preview-paper preview-turn-face">
                {pages[turn.from + (turn.direction > 0 ? 1 : 0)].content}
              </div>
              <div className="preview-paper preview-turn-face preview-turn-back">
                {pages[turn.to + (turn.direction < 0 ? 1 : 0)].content}
              </div>
            </motion.div>
          </>}
        </>}
      </div>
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
