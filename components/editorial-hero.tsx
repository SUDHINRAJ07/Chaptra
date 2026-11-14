"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, FileText, Pause, Play } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { BookHero } from "./book-hero";
import { chapterTitle, contents, passage } from "./sample";

const slides = [
  { label: "Book publishing studio", title: "Turn manuscripts into", emphasis: "books.", description: "Design, typeset and publish your manuscript from one studio.", action: "Try the book preview", href: "#studio-preview" },
  { label: "Manuscript workflow", title: "Start with", emphasis: "your words.", description: "Import DOCX or TXT and review how the Studio reads your manuscript and its structure.", action: "See how it works", href: "#how-it-works" },
  { label: "Professional typesetting", title: "Give every page", emphasis: "a form.", description: "Explore the finished pages, switch layouts and see how the book reads in a facing spread.", action: "Explore the layout", href: "#studio-preview" },
  { label: "Publishing outputs", title: "One book.", emphasis: "Two editions.", description: "Prepare a print-ready PDF and a reflowable EPUB from the same reviewed manuscript.", action: "See publishing outputs", href: "#publishing-outputs" },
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
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [rotation, setRotation] = useState<boolean | null>(null);
  const [reading, setReading] = useState(false);
  const [slideFocused, setSlideFocused] = useState(false);
  const rotating = rotation ?? !reducedMotion;
  const slide = slides[index];
  const turn = (direction: number) => {
    setReading(false);
    setIndex((current) => (current + direction + slides.length) % slides.length);
  };
  const duration = reducedMotion ? 0 : 0.45;

  useEffect(() => {
    if (!rotating || reading || slideFocused) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((current) => (current + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [index, rotating, reading, slideFocused]);

  return <section className="editorial-hero" aria-label="Featured publishing workflow" aria-roledescription="carousel">
    <div className="editorial-masthead">
      <a href="#top">BOOK <span>Creation Studio</span></a>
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
          <motion.div className="editorial-hero-copy"
            initial={reducedMotion ? false : { y: 26 }} animate={{ y: 0 }}
            transition={{ duration, ease: [0.22, 1, 0.36, 1] }}>
            <p className="eyebrow"><span className="eyebrow-dash" />{slide.label}</p>
            <h1>{slide.title} <em>{slide.emphasis.slice(0, -1)}<span>.</span></em></h1>
            <a className="editorial-hero-action" href={slide.href}>{slide.action}<ArrowUpRight size={17} /></a>
          </motion.div>
          <motion.div className={`editorial-art editorial-art-${index}`}
            initial={reducedMotion ? false : { clipPath: "inset(0 0 12% 0)", y: 18 }}
            animate={{ clipPath: "inset(0% -12% -12% -12%)", y: 0 }}
            transition={{ duration, ease: [0.22, 1, 0.36, 1] }}>
            <SlideArtwork index={index} onReadingChange={setReading} />
          </motion.div>
          <p className="editorial-hero-summary">{slide.description}</p>
        </motion.div>
      </AnimatePresence>
    </div>
    <a className="editorial-scroll" href="#how-it-works">Scroll <ArrowDown size={15} /></a>
    <div className="editorial-slide-controls" aria-label="Slide navigation">
      <button type="button" aria-label={rotating ? "Pause automatic slides" : "Play automatic slides"} onClick={() => setRotation(!rotating)}>
        {rotating ? <Pause size={15} /> : <Play size={15} />}
      </button>
      <button type="button" aria-label="Previous slide" onClick={() => turn(-1)}><ArrowLeft size={17} /></button>
      <output aria-label="Current slide">{slideNumber(index)} <span /> {slideNumber(slides.length - 1)}</output>
      <button type="button" aria-label="Next slide" onClick={() => turn(1)}><ArrowRight size={17} /></button>
    </div>
  </section>;
}
