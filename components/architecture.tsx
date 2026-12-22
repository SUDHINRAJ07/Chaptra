"use client";

import { ArrowDown, Box, CheckCircle2, FileInput, Layers3, ScanText, Split } from "lucide-react";
import { useState } from "react";

const nodes = [
  { name: "Manuscript Input", icon: FileInput, detail: "Import a DOCX document or UTF-8 text file." },
  { name: "Semantic Document Parser", icon: ScanText, detail: "Extract supported content in source order and identify its structure." },
  { name: "Unified Document Model", icon: Box, detail: "Keep metadata, sections, stable IDs and source information in one model." },
  { name: "Typesetting Engine", icon: Layers3, detail: "Apply styles and determine layout, pagination, headings and running furniture." },
  { name: "PDF Renderer / EPUB Generator", icon: Split, detail: "Render fixed pages through PyMuPDF and package reflowable XHTML for EPUB 3." },
  { name: "Validation & Export", icon: CheckCircle2, detail: "Check the produced files and write validation reports. Run EPUBCheck when available." },
];

export function Architecture() {
  const [active, setActive] = useState(0);
  const { name, icon: ActiveIcon, detail } = nodes[active];
  return <div className="architecture" data-reveal>
    <div className="architecture-flow" aria-label="Publishing architecture">
      {nodes.map(({ name, icon: Icon }, index) => <div className="architecture-item" key={name} data-passed={index < active ? "" : undefined}>
        <button type="button" aria-pressed={active === index} onFocus={() => setActive(index)} onPointerEnter={(event) => { if (event.pointerType === "mouse") setActive(index); }} onClick={() => setActive(index)}>
          <Icon size={19} /><span>{name}</span>
        </button>
        {index < nodes.length - 1 && <span className="architecture-arrow" aria-hidden="true"><ArrowDown size={15} /></span>}
      </div>)}
    </div>
    <div className="architecture-detail">
      <div aria-live="polite">
        <div className="architecture-detail-copy" key={active}>
          <span className="feature-icon"><ActiveIcon size={24} aria-hidden="true" /></span>
          <h3>{name}</h3>
          <p>{detail}</p>
        </div>
      </div>
      <div className="architecture-diagram" aria-hidden="true">
        <span className="architecture-diagram-face" key={active}><ActiveIcon size={42} /></span>
      </div>
    </div>
  </div>;
}
