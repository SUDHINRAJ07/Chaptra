"use client";

import { ArrowDownRight, ArrowUpRight, BookOpen, Menu, X } from "lucide-react";
import { motion, useReducedMotion, useSpring } from "motion/react";
import { useRef, type ReactNode } from "react";

import { studioUrl } from "./config";

const links = [
  { href: "#top", title: "Home" },
  { href: "#how-it-works", title: "How It Works" },
  { href: "#features", title: "Features" },
  { href: "#studio-preview", title: "Book Preview" },
  { href: "#publishing-outputs", title: "Publishing Outputs" },
  { href: "#technology", title: "Technology" },
  { href: "#about", title: "About" },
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
  const menu = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  return <header>
    <div className="editorial-rail">
      <a href="#top" aria-label="BOOK Creation Studio home"><BookOpen size={22} /></a>
      <button ref={menuButton} type="button" aria-haspopup="dialog" aria-controls="site-nav" aria-label="Open menu" onClick={() => menu.current?.showModal()}>
        <Menu size={22} /><span>Menu</span>
      </button>
      <a className="editorial-rail-demo" href={studioUrl || "#studio-preview"} aria-label="Try the demo"><span>Try the demo</span><ArrowUpRight size={16} /></a>
    </div>
    <dialog ref={menu} className="editorial-menu" id="site-nav" aria-label="Site menu"
      onClose={() => menuButton.current?.focus({ preventScroll: true })}
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="editorial-menu-body">
        <div className="editorial-menu-top"><Brand /><button type="button" aria-label="Close menu" onClick={() => menu.current?.close()}><X size={24} /></button></div>
        <nav aria-label="Main navigation">
          {links.map(({ href, title }, index) => <a href={href} key={href} onClick={() => menu.current?.close()}><span>{String(index + 1).padStart(2, "0")}</span>{title}<ArrowUpRight size={18} /></a>)}
        </nav>
        <a className="editorial-menu-demo" href={studioUrl || "#studio-preview"} onClick={() => menu.current?.close()}>Try the demo <ArrowUpRight size={18} /></a>
      </div>
    </dialog>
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
  return <div className="footer-artwork" data-reveal
    onPointerMove={(event) => {
      if (event.pointerType !== "mouse") return;
      const rect = event.currentTarget.getBoundingClientRect();
      const position = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      event.currentTarget.style.setProperty("--footer-reveal", `${position * 100}%`);
    }}
    onPointerLeave={(event) => event.currentTarget.style.removeProperty("--footer-reveal")}>
    <span className="footer-word-outline" aria-hidden="true">STUDIO</span>
    <span className="footer-word-image" aria-hidden="true">STUDIO</span>
  </div>;
}
