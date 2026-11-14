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
  const container = useRef<HTMLDivElement>(null);
  const pinned = useRef<HTMLDivElement>(null);
  const scrollRange = useRef<{ start: number; end: number } | null>(null);
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);

  useEffect(() => {
    let active = true;
    let revert: (() => void) | undefined;
    loadScroll().then(({ gsap, ScrollTrigger }) => {
      if (!active || !container.current || !pinned.current) return;
      const media = gsap.matchMedia();
      revert = () => media.revert();
      media.add("(min-width: 900px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)", () => {
        const trigger = ScrollTrigger.create({
          trigger: container.current,
          pin: pinned.current,
          start: () => `top ${(document.querySelector<HTMLElement>(".top-header")?.offsetHeight ?? 0) + 12}px`,
          end: "+=840",
          anticipatePin: 1,
          onUpdate: ({ progress }) => setStage(Math.min(stages.length - 1, Math.floor(progress * stages.length))),
        });
        scrollRange.current = trigger;
        return () => { scrollRange.current = null; trigger.kill(); };
      });
    });
    return () => { active = false; revert?.(); };
  }, []);

  function select(index: number) {
    setStage(index);
    if (!scrollRange.current) return;
    const { start, end } = scrollRange.current;
    window.scrollTo({ top: start + ((index + 0.5) / stages.length) * (end - start), behavior: "instant" });
  }

  const { title, format, text } = stages[stage];
  return <div className="story-track" ref={container}>
    <div className="story-panel" ref={pinned}>
      <div className="story-steps" aria-label="Publishing workflow">
        {stages.map(({ title: name, icon: Icon }, index) => <button className="story-step" type="button" key={name} onClick={() => select(index)} aria-pressed={index === stage}>
          <Icon size={17} /><span>{name}</span>
        </button>)}
      </div>
      <div className="story-grid">
        <div className="story-description">
          <span className="demo-label">SAMPLE WORKFLOW</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={stage} initial={reduced ? false : { opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0, y: -6 }} transition={{ duration: 0.16 }}>
              <h3>{title}</h3><p>{text}</p><span className="story-format">{format}</span>
            </motion.div>
          </AnimatePresence>
          <button type="button" className="story-next" onClick={() => select((stage + 1) % stages.length)}>
            {stage === stages.length - 1 ? "Start again" : "Next step"} <ArrowRight size={17} />
          </button>
        </div>
        <div className="story-stage" aria-label="Sample manuscript visualization">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div className={"story-frame story-frame-" + stage} key={stage}
              initial={reduced ? false : { opacity: 0, scale: 0.92, y: 28, rotateY: -24, rotateX: 11 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotateY: 0, rotateX: 0 }}
              exit={reduced ? undefined : { opacity: 0, scale: 0.96, y: -13, rotateY: 17 }}
              transition={{ duration: reduced ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}>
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
                <motion.div initial={reduced ? false : { x: "42%", rotateY: -36, rotate: -8 }} animate={{ x: 0, rotateY: 0, rotate: 0 }} transition={{ type: "spring", stiffness: 180, damping: 19 }}><FileText size={34} /><strong>PDF</strong><small>Print edition</small></motion.div>
                <motion.div initial={reduced ? false : { x: "-42%", rotateY: 36, rotate: 8 }} animate={{ x: 0, rotateY: 0, rotate: 0 }} transition={{ type: "spring", stiffness: 180, damping: 19 }}><BookOpen size={34} /><strong>EPUB 3</strong><small>Digital edition</small></motion.div>
              </div>}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  </div>;
}
