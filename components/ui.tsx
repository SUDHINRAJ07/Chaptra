"use client";

import { ArrowDownRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { motion, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { studioUrl } from "./config";

const navigation = [
  { title: "Workflow", links: [{ href: "#how-it-works", title: "How It Works" }, { href: "#studio-preview", title: "Book Preview" }] },
  { title: "Platform", links: [{ href: "#features", title: "Features" }, { href: "#technology", title: "Technology" }] },
];

export function Brand() {
  return <a className="brand" href="#top" aria-label="BOOK Creation Studio home">
    <span className="brand-mark" aria-hidden="true">
      <span className="brand-book"><span /><span /></span>
    </span>
    <span>BOOK<span className="brand-rest"> Creation Studio</span><small>GENTIZE INNOVATIONS</small></span>
  </a>;
}

export function Header() {
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const dismiss = (event: PointerEvent) => {
      if (nav.current?.contains(event.target as Node)) return;
      nav.current?.querySelector<HTMLDetailsElement>("details[open]")?.removeAttribute("open");
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);

  return <header className="top-header">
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
        <a className="top-navigation-direct" href="#about">About</a>
      </nav>
      <a className="top-header-demo" href={studioUrl || "#studio-preview"}>Try the demo <ArrowUpRight size={15} /></a>
    </div>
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
        <div><Brand /><p>From Manuscript to Masterpiece.</p></div>
        <nav aria-label="Footer navigation">
          <a href="#features">Product Features</a><a href="#technology">Technology</a><a href="#about">About the Project</a>
          {github && <a href={github}>GitHub <ArrowUpRight size={14} /></a>}
          {linkedin && <a href={linkedin}>LinkedIn <ArrowUpRight size={14} /></a>}
        </nav>
      </div>
    </div>
    <FooterArtwork />
    <div className="shell footer-bottom"><span>© {new Date().getFullYear()} Gentize Innovations</span><span>BOOK Creation Studio</span><a className="back-top" href="#top" aria-label="Back to top"><ArrowDownRight size={20} /></a></div>
  </footer>;
}

function FooterArtwork() {
  const [reveal, setReveal] = useState(false);
  return <button type="button" className="footer-artwork" aria-label="Reveal the book artwork in STUDIO" aria-pressed={reveal}
    onClick={() => setReveal((shown) => !shown)}
    onBlur={() => setReveal(false)}
    onPointerMove={(event) => {
      if (event.pointerType !== "mouse") return;
      const rect = event.currentTarget.getBoundingClientRect();
      const position = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      event.currentTarget.style.setProperty("--footer-reveal", `${position * 100}%`);
    }}
    onPointerLeave={(event) => {
      event.currentTarget.style.removeProperty("--footer-reveal");
      if (event.pointerType === "mouse") setReveal(false);
    }}>
    <span className="footer-word-outline" aria-hidden="true">STUDIO</span>
    <span className="footer-word-image" aria-hidden="true">STUDIO</span>
  </button>;
}
