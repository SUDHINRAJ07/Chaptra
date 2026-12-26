"use client";

import { ArrowRight, ArrowUpRight, BookOpen, Check, FileText } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { BookHero } from "./book-hero";
import { studioSignInUrl } from "./config";
import { chapterTitle, contents, passage } from "./sample";

const slides = [
  {
    label: "Chaptera Publishing Studio",
    title: "Turn drafts into",
    emphasis: "published books.",
    lead: "Publish-ready book design in minutes. Import your manuscript, structure every chapter automatically, and export bookstore-grade Print PDF & EPUB 3 from one workspace.",
    caption: "Live 3D edition showcase crafted directly from a sample DOCX manuscript.",
    action: "Try book preview",
    href: "#studio-preview",
  },
  {
    label: "Automated Workflow",
    title: "Import your text.",
    emphasis: "We structure it.",
    lead: "Drop in a Word document or UTF-8 draft. Chaptera preserves Roman & Arabic numbering, builds front matter, and links your table of contents without manual formatting.",
    caption: "Automatic semantic parsing keeps your chapter order and hierarchy intact.",
    action: "See how it works",
    href: "#how-it-works",
  },
  {
    label: "Studio Typography",
    title: "Bookstore layout,",
    emphasis: "zero manual work.",
    lead: "Apply calibrated trim sizes, mirrored margins, running headers, and folio numbers—or clone the layout geometry of any reference PDF in one click.",
    caption: "Preview facing spreads and dial in print-ready geometry before exporting.",
    action: "Explore the layout",
    href: "#studio-preview",
  },
  {
    label: "Dual-Edition Export",
    title: "One manuscript.",
    emphasis: "Print & digital.",
    lead: "Publish across print and ebooks from a single reviewed project—high-resolution Print PDF interiors and EPUBCheck-ready EPUB 3 together.",
    caption: "Fixed-layout print pages and reflowable digital chapters built from one model.",
    action: "See publishing outputs",
    href: "#publishing-outputs",
  },
];

const proofPoints = [
  "DOCX & UTF-8 Import",
  "Print PDF & EPUB 3",
  "Layout Cloner Included",
];

function SlideArtwork({ index, onReadingChange }: { index: number; onReadingChange: (open: boolean) => void }) {
  if (index === 0) return <BookHero onReadingChange={onReadingChange} />;
  if (index === 1) return <div className="editorial-manuscript">
    <div className="editorial-file"><FileText size={17} /> the-quiet-between.docx</div>
    <h2>I. {chapterTitle}</h2>
    {passage.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
  </div>;
  if (index === 2) return <div className="editorial-spread">
    <div><small>Front matter</small><h2>The Quiet<br />Between</h2><p>Elena Rowan</p></div>
    <div><small>Linked navigation</small><h2>Contents</h2>{contents.map((entry) =>
      <p className="toc-entry" key={entry.title}><span>{entry.title}</span><i /><span>{entry.folio}</span></p>)}</div>
  </div>;
  return <div className="editorial-editions">
    <div><FileText size={25} /><strong>PDF</strong><small>Print edition</small></div>
    <div><BookOpen size={25} /><strong>EPUB 3</strong><small>Digital edition</small></div>
  </div>;
}

function slideNumber(index: number) {
  return String(index + 1).padStart(2, "0");
}

export function EditorialHero() {
  const heroRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [reading, setReading] = useState(false);
  const [slideFocused, setSlideFocused] = useState(false);
  const [pageHidden, setPageHidden] = useState(true);
  const [heroVisible, setHeroVisible] = useState(true);
  const paused = reading || slideFocused || pageHidden || !heroVisible;
  const slide = slides[index];
  const duration = reducedMotion ? 0 : 0.45;

  useEffect(() => {
    const updateVisibility = () => setPageHidden(document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setHeroVisible(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return <section ref={heroRef} className="editorial-hero" aria-label="Featured publishing workflow" aria-roledescription="carousel">
    <div className="editorial-masthead">
      <a href="#top">Chaptera <span>Publishing Studio</span></a>
      <span>Gentize Innovations</span>
    </div>
    <div className="editorial-slide-picker" aria-label="Choose a slide">
      {slides.map((item, position) => <button key={item.label} type="button" onClick={() => {
        if (index !== position) setReading(false);
        setIndex(position);
      }}
        aria-label={`Show slide ${position + 1}: ${item.label}`} aria-pressed={index === position}>
        {slideNumber(position)} <span aria-hidden="true" />
      </button>)}
    </div>
    <span className="editorial-ghost" aria-hidden="true">{slideNumber(index)}</span>
    <div className="editorial-slide" role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}`}
      onFocusCapture={() => setSlideFocused(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setSlideFocused(false); }}>
      <AnimatePresence initial={false} mode="wait">
        <motion.div className="editorial-slide-content" key={index}
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.17 }}>
          <motion.div className={index === 2 ? "editorial-hero-copy editorial-hero-copy-typesetting" : "editorial-hero-copy"}
            initial={reducedMotion ? false : { y: 26 }} animate={{ y: 0 }}
            transition={{ duration, ease: [0.22, 1, 0.36, 1] }}>
            <p className="eyebrow"><span className="eyebrow-dash" />{slide.label}</p>
            <h1>{slide.title} <em>{slide.emphasis.slice(0, -1)}<span>.</span></em></h1>
            <p className="editorial-hero-lead">{slide.lead}</p>
            <div className="editorial-hero-ctas">
              <a className="editorial-hero-action" href={studioSignInUrl || "#pricing"}>
                <span>{studioSignInUrl ? "Start in Chaptera Studio" : "Get Author Pro"}</span>
                <ArrowUpRight size={17} />
              </a>
              <a className="editorial-hero-secondary" href={slide.href}>
                <span>{slide.action}</span>
                <ArrowRight size={15} />
              </a>
            </div>
            <ul className="editorial-hero-proof" aria-label="Included studio capabilities">
              {proofPoints.map((item) => (
                <li key={item}>
                  <Check size={13} strokeWidth={2.8} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
          <motion.div className={`editorial-art editorial-art-${index}`}
            initial={reducedMotion ? false : { clipPath: "inset(0 0 12% 0)", y: 18 }}
            animate={{ clipPath: index === 0 ? "inset(-12%)" : "inset(0% -12% -12% -12%)", y: 0 }}
            transition={{ duration, ease: [0.22, 1, 0.36, 1] }}>
            <SlideArtwork index={index} onReadingChange={setReading} />
          </motion.div>
          <p className="editorial-hero-summary">{slide.caption}</p>
        </motion.div>
      </AnimatePresence>
    </div>
    <output className="editorial-slide-progress" aria-live="off" aria-label={`Slide ${index + 1} of ${slides.length}`}>
      <span>{slideNumber(index)}</span>
      <span className="editorial-progress-track" aria-hidden="true">
        <span key={index} className="editorial-progress-fill" style={{ animationPlayState: paused ? "paused" : "running" }}
          onAnimationEnd={() => setIndex((current) => (current + 1) % slides.length)} />
      </span>
      <span className="editorial-slide-total">{slideNumber(slides.length - 1)}</span>
    </output>
  </section>;
}
