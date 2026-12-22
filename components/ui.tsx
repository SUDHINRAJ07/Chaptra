"use client";

import { ArrowDownRight, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { studioSignInUrl } from "./config";

const navigation = [
  { title: "Workflow", links: [{ href: "#how-it-works", title: "How It Works" }, { href: "#studio-preview", title: "Book Preview" }] },
  { title: "Platform", links: [{ href: "#features", title: "Features" }, { href: "#technology", title: "Technology" }, { href: "#faq", title: "FAQ" }] },
];

export function Brand({ dark = false }: { dark?: boolean } = {}) {
  return <a className="brand" href="#top" aria-label="Chaptera home">
    <img className="brand-logo" src={dark ? "/chaptera-logo-footer.png" : "/chaptera-logo.png"} alt="Chaptera" width={1281} height={263} />
  </a>;
}

export function Header() {
  const header = useRef<HTMLElement>(null);
  const nav = useRef<HTMLElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 320, damping: 34, restDelta: 0.001 });

  useLayoutEffect(() => {
    const el = header.current;
    if (!el) return;
    const syncOffset = () => {
      const offset = Math.round(el.getBoundingClientRect().height);
      document.documentElement.style.setProperty("--scroll-offset", `${offset}px`);
    };
    syncOffset();
    const observer = new ResizeObserver(syncOffset);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const dismiss = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!nav.current?.contains(target)) {
        nav.current?.querySelector<HTMLDetailsElement>("details[open]")?.removeAttribute("open");
      }
      if (!header.current?.contains(target)) {
        setMobileMenuOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth > 660) setMobileMenuOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <header className="top-header" ref={header}
    onKeyDown={(event) => {
      if (event.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    }}>
    <div className="scroll-progress-track" aria-hidden="true">
      <motion.span className="scroll-progress-bar" style={{ scaleX: reduced ? scrollYProgress : smoothProgress }} />
    </div>
    <div className="top-header-inner shell">
      <Brand />
      <nav ref={nav} className="top-navigation" aria-label="Main navigation"
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          const group = event.currentTarget.querySelector<HTMLDetailsElement>("details[open]");
          if (!group) return;
          group.open = false;
          group.querySelector("summary")?.focus();
        }}
        onClick={(event) => {
          if ((event.target as Element).closest("a")) {
            event.currentTarget.querySelector<HTMLDetailsElement>("details[open]")?.removeAttribute("open");
          }
        }}>
        <a className="top-navigation-direct" href="#top">Home</a>
        {navigation.map(({ title, links }) => <details key={title} name="top-navigation">
          <summary>{title}<ChevronDown size={14} aria-hidden="true" /></summary>
          <div className="top-navigation-links">
            {links.map((link) => <a key={link.href} href={link.href}>{link.title}</a>)}
          </div>
        </details>)}
        <a className="top-navigation-direct" href="#publishing-outputs">Outputs</a>
        <a className="top-navigation-direct" href="#pricing">Pricing</a>
        <a className="top-navigation-direct" href="#about">About</a>
      </nav>
      <a className="top-header-demo" href={studioSignInUrl || "#studio-preview"}>Try the demo <ArrowUpRight size={15} /></a>
      <button
        type="button"
        className="mobile-menu-toggle"
        aria-expanded={mobileMenuOpen}
        aria-controls="mobile-nav-drawer"
        aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        onClick={() => setMobileMenuOpen((open) => !open)}
      >
        {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
      </button>
    </div>
    {mobileMenuOpen && (
      <nav id="mobile-nav-drawer" className="mobile-nav-drawer" aria-label="Mobile navigation"
        onClick={(event) => {
          if ((event.target as Element).closest("a")) {
            setMobileMenuOpen(false);
          }
        }}>
        <div className="mobile-nav-group">
          <span className="mobile-nav-group-title">Explore</span>
          <div className="mobile-nav-links">
            <a href="#top">Home</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#studio-preview">Book Preview</a>
            <a href="#publishing-outputs">Outputs</a>
          </div>
        </div>
        <div className="mobile-nav-group">
          <span className="mobile-nav-group-title">Platform</span>
          <div className="mobile-nav-links">
            <a href="#features">Features</a>
            <a href="#technology">Technology</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
            <a href="#about">About</a>
          </div>
        </div>
      </nav>
    )}
  </header>;
}

export function MagneticLink({ href, children, className = "button button-primary" }: { href: string; children: ReactNode; className?: string }) {
  const x = useSpring(0, { stiffness: 260, damping: 21 });
  const y = useSpring(0, { stiffness: 260, damping: 21 });
  const reduced = useReducedMotion();
  return <motion.a href={href} className={className} style={{ x, y }}
    onPointerMove={(event) => {
      if (reduced || event.pointerType !== "mouse") return;
      const rect = event.currentTarget.getBoundingClientRect();
      x.set((event.clientX - rect.left - rect.width / 2) * 0.11);
      y.set((event.clientY - rect.top - rect.height / 2) * 0.2);
    }}
    onPointerLeave={() => { x.set(0); y.set(0); }}>
    {children}
  </motion.a>;
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="eyebrow"><span className="eyebrow-dash" />{children}</p>;
}

export function SectionIntro({ label, title, children }: { label: string; title: ReactNode; children: ReactNode }) {
  return <div className="section-intro" data-reveal>
    <div><SectionLabel>{label}</SectionLabel><h2>{title}</h2></div>
    <p>{children}</p>
  </div>;
}

export function FeatureCard({ title, description, icon, children }: { title: string; description: string; icon: ReactNode; children: ReactNode }) {
  return <article className="feature-card"
    onPointerMove={(event) => {
      const bounds = event.currentTarget.getBoundingClientRect();
      event.currentTarget.style.setProperty("--pointer-x", (event.clientX - bounds.left) + "px");
      event.currentTarget.style.setProperty("--pointer-y", (event.clientY - bounds.top) + "px");
    }}>
    <div className="feature-icon">{icon}</div><h3>{title}</h3><p>{description}</p>
    <div className="feature-visual" aria-hidden="true">{children}</div>
  </article>;
}

export function Footer() {
  const github = process.env.NEXT_PUBLIC_GITHUB_URL?.trim();
  const linkedin = process.env.NEXT_PUBLIC_LINKEDIN_URL?.trim();
  return <footer className="site-footer">
    <div className="shell">
      <div className="footer-main">
        <div><Brand dark /><p>From Manuscript to Masterpiece.</p></div>
        <div className="footer-right">
          <nav aria-label="Footer navigation">
            <a href="#features">Product Features</a><a href="#technology">Technology</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a><a href="#about">About the Project</a>
            {github && <a href={github}>GitHub <ArrowUpRight size={14} /></a>}
            {linkedin && <a href={linkedin}>LinkedIn <ArrowUpRight size={14} /></a>}
          </nav>
          <div className="footer-project-pills" aria-label="Book Creation Studio highlights">
            <a href="#how-it-works">DOCX &amp; TXT Engine</a>
            <a href="#publishing-outputs">Print PDF &amp; EPUB 3</a>
            <a href="#studio-preview">Book Preview</a>
            <a className="footer-studio-pill" href={studioSignInUrl || "#studio-preview"}>Open Studio <ArrowUpRight size={13} /></a>
          </div>
        </div>
      </div>
    </div>
    <FooterArtwork />
    <div className="shell footer-bottom"><span>© {new Date().getFullYear()} Gentize Innovations</span><span>Chaptera</span><a className="back-top" href="#top" aria-label="Back to top"><ArrowDownRight size={20} /></a></div>
  </footer>;
}

function FooterArtwork() {
  const word = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useLayoutEffect(() => {
    const element = word.current;
    if (!element) return;
    const letters = Array.from(element.querySelectorAll<HTMLElement>(".footer-letter"));

    const alignArtwork = () => {
      const { left, width: visualWidth } = element.getBoundingClientRect();
      const width = Number.parseFloat(getComputedStyle(element).width);
      if (visualWidth <= 0 || width <= 0) return;
      // Background positions use the word's width before horizontal scaling.
      const toLayoutPixels = width / visualWidth;
      const offsets = letters.map((letter) => (left - (letter.firstElementChild ?? letter).getBoundingClientRect().left) * toLayoutPixels);
      element.style.setProperty("--art-width", width + "px");
      letters.forEach((letter, index) => {
        letter.style.setProperty("--art-offset", offsets[index] + "px");
      });
    };

    alignArtwork();
    const observer = new ResizeObserver(alignArtwork);
    observer.observe(element);
    letters.forEach((letter) => observer.observe(letter));
    return () => {
      observer.disconnect();
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, []);

  const activateAtPoint = (clientX: number) => {
    const element = word.current;
    if (!element) return;
    if (hideTimer.current) clearTimeout(hideTimer.current);
    const letters = Array.from(element.querySelectorAll<HTMLElement>(".footer-letter"));
    const hit = letters.findIndex((letter) => {
      const rect = letter.getBoundingClientRect();
      return clientX >= rect.left && clientX <= rect.right;
    });
    if (hit !== -1) setActiveIndex(hit);
  };

  const scheduleHide = () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setActiveIndex(null), 950);
  };

  return <div className="footer-artwork" aria-hidden="true"
    onPointerDown={(event) => {
      if (event.pointerType !== "mouse") activateAtPoint(event.clientX);
    }}
    onPointerMove={(event) => {
      if (event.pointerType !== "mouse" && event.buttons > 0) activateAtPoint(event.clientX);
    }}
    onTouchStart={(event) => {
      if (event.touches.length > 0) activateAtPoint(event.touches[0].clientX);
    }}
    onTouchMove={(event) => {
      if (event.touches.length > 0) activateAtPoint(event.touches[0].clientX);
    }}
    onTouchEnd={scheduleHide}
    onPointerUp={scheduleHide}
    onPointerCancel={scheduleHide}>
    <div className="footer-word" ref={word}>
      {Array.from("STUDIO", (letter, index) => (
        <span className="footer-letter" key={letter} data-letter={letter}
          data-active={activeIndex === index ? "true" : undefined}>
          <span>{letter}</span>
        </span>
      ))}
    </div>
  </div>;
}
