"use client";

import { ArrowDownRight, ArrowUpRight, Menu, X } from "lucide-react";
import { motion, useReducedMotion, useSpring } from "motion/react";
import { useState, type ReactNode } from "react";

import { studioUrl } from "./config";

const links = [
  { href: "#features", title: "Features" },
  { href: "#how-it-works", title: "How It Works" },
  { href: "#technology", title: "Technology" },
  { href: "#publishing-outputs", title: "Publishing Outputs" },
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
  const [open, setOpen] = useState(false);
  return <header className="site-header">
    <div className="shell header-inner">
      <Brand />
      <nav className={open ? "site-nav is-open" : "site-nav"} id="site-nav" aria-label="Main navigation">
        {links.map(({ href, title }) => <a href={href} key={href} onClick={() => setOpen(false)}>{title}</a>)}
      </nav>
      <a className="button button-dark nav-launch" href={studioUrl || "#studio-preview"}>Try the demo <ArrowUpRight size={15} /></a>
      <button className="menu-button icon-button" type="button" aria-controls="site-nav" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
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
        <a className="back-top" href="#top" aria-label="Back to top"><ArrowDownRight size={20} /></a>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Gentize Innovations</span><span>BOOK Creation Studio</span></div>
    </div>
  </footer>;
}
