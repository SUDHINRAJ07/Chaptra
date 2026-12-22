"use client";

import { ArrowRight, BookOpen, Check, FileText, ListTree, ScanText, Type } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { chapterTitle, contents, passage } from "./sample";

const stages = [
  { title: "Manuscript input", format: "DOCX / TXT", icon: FileText, text: "Open a Word document or UTF-8 text file. Read the manuscript in its original order." },
  { title: "Semantic parsing", format: "Headings & text", icon: ScanText, text: "Identify heading levels and chapter boundaries while preserving the author’s numbering." },
  { title: "Book structuring", format: "Front matter & TOC", icon: ListTree, text: "Assemble the half title, copyright and introduction. Build a table of contents linked to the chapters." },
  { title: "Typesetting", format: "Typography & layout", icon: Type, text: "Apply the layout preset, set mirrored margins and add running headers, page numbers and chapter openings." },
  { title: "Publishing outputs", format: "PDF + EPUB 3", icon: BookOpen, text: "Use one reviewed document to generate a paginated print PDF and a reflowable EPUB 3." },
];

async function loadScroll() {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
  gsap.registerPlugin(ScrollTrigger);
  return { gsap, ScrollTrigger };
}

export function SectionReveals() {
  useEffect(() => {
    let active = true;
    let revert: (() => void) | undefined;
    loadScroll().then(({ gsap, ScrollTrigger }) => {
      if (!active) return;
      const media = gsap.matchMedia();
      revert = () => media.revert();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
          gsap.from(element, {
            y: 19, opacity: 0, duration: 0.52, ease: "power2.out",
            scrollTrigger: { trigger: element, start: "top 96%", once: true },
          });
        });
        const cards = gsap.utils.toArray<HTMLElement>(".feature-card");
        gsap.set(cards, { autoAlpha: 0, y: 26, rotateX: -8, transformPerspective: 800, transformOrigin: "50% 100%" });
        ScrollTrigger.batch(cards, {
          start: "top 94%",
          interval: 0.12,
          once: true,
          onEnter: (row) => gsap.to(row, {
            autoAlpha: 1, y: 0, rotateX: 0, duration: 0.68, stagger: 0.085,
            ease: "power3.out", clearProps: "opacity,visibility,transform,transformOrigin",
          }),
        });
      });
    });
    return () => { active = false; revert?.(); };
  }, []);
  return null;
}

export function Story() {
  const stagePanel = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);
  const activeStage = stages[stage];

  return <div className="story-grid workflow-showcase">
    <div className="story-stage" id="workflow-preview" data-stage={stage} ref={stagePanel} aria-label="Sample manuscript visualization"
      onPointerMove={(event) => {
        if (reduced || event.pointerType !== "mouse") return;
        const bounds = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty("--workflow-yaw", `${((event.clientX - bounds.left) / bounds.width - 0.5) * 12}deg`);
        event.currentTarget.style.setProperty("--workflow-pitch", `${(0.5 - (event.clientY - bounds.top) / bounds.height) * 9}deg`);
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty("--workflow-yaw");
        event.currentTarget.style.removeProperty("--workflow-pitch");
      }}>
      <span className="workflow-stage-number" aria-hidden="true">{String(stage + 1).padStart(2, "0")}</span>
      <div className="workflow-tilt">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div className={"story-frame story-frame-" + stage} key={stage}
            initial={reduced ? false : { opacity: 0, scale: 0.92, y: 20, rotateY: -22, rotateX: 9 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateY: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: reduced ? 1 : 0.97, y: reduced ? 0 : -9, rotateY: reduced ? 0 : 12, transition: { duration: reduced ? 0 : 0.24, ease: "easeInOut" } }}
            transition={{ duration: reduced ? 0 : 0.9, ease: [0.25, 0.1, 0.25, 1] }}>
              {stage < 2 && <div className="raw-sheet story-doc">
                <div className="raw-file"><FileText size={16} /> the-quiet-between.docx</div>
                <div className={stage === 1 ? "parsed-title" : ""}>I. {chapterTitle}{stage === 1 && <span>HEADING 1 <Check size={12} /></span>}</div>
                {passage.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>}
              {stage === 2 && <div className="story-spread">
                <div><small>FRONT MATTER</small><h4>The Quiet Between</h4><p>Elena Rowan</p><hr /><p>Half title · Copyright · Introduction</p></div>
                <div><small>LINKED NAVIGATION</small><h4>Contents</h4>{contents.map((entry) => <p className="toc-entry" key={entry.title}><span>{entry.title}</span><i /><span>{entry.folio}</span></p>)}</div>
              </div>}
              {stage === 3 && <div className="story-typeset"><span>I.</span><h4>{chapterTitle}</h4><p>{passage[0]}</p><p>{passage[1]}</p><small>1</small></div>}
              {stage === 4 && <div className="story-output">
                <motion.div initial={reduced ? false : { x: "42%", rotateY: -36, rotate: -8 }} animate={{ x: 0, rotateY: 0, rotate: 0 }} transition={{ duration: reduced ? 0 : 1, ease: [0.25, 0.1, 0.25, 1] }}><FileText size={34} /><strong>PDF</strong><small>Print edition</small></motion.div>
                <motion.div initial={reduced ? false : { x: "-42%", rotateY: 36, rotate: 8 }} animate={{ x: 0, rotateY: 0, rotate: 0 }} transition={{ duration: reduced ? 0 : 1, ease: [0.25, 0.1, 0.25, 1] }}><BookOpen size={34} /><strong>EPUB 3</strong><small>Digital edition</small></motion.div>
              </div>}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="workflow-stage-label"><activeStage.icon size={17} />{activeStage.title}<span>{activeStage.format}</span></div>
    </div>
    <div className="story-steps" role="group" aria-label="Publishing workflow">
      {stages.map(({ title, text, icon: Icon }, index) => {
        const number = String(index + 1).padStart(2, "0");
        const content = <>
          <span className="workflow-card-top"><Icon size={21} aria-hidden="true" /><span aria-hidden="true">{number}</span></span>
          <strong>{title}</strong><span className="workflow-card-copy">{text}</span>
          <span className="workflow-card-number" aria-hidden="true">{number}</span>
        </>;
        return <button className="story-step" type="button" key={title}
          onPointerEnter={(event) => { if (event.pointerType === "mouse") setStage(index); }}
          onFocus={() => setStage(index)} onClick={() => setStage(index)} aria-pressed={index === stage} aria-controls="workflow-preview">
          <span className="workflow-card-face">{content}</span>
          <span className="workflow-card-face workflow-card-face-active" aria-hidden="true">{content}</span>
        </button>;
      })}
      <button type="button" className="story-next" onClick={() => setStage((stage + 1) % stages.length)}>
        {stage === stages.length - 1 ? "Start again" : "Next step"} <ArrowRight size={17} />
      </button>
    </div>
  </div>;
}
