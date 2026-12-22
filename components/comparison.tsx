"use client";

import { ChevronsLeftRight, FileText, Type } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { bookTitle, chapterTitle, contents, passage } from "./sample";

export function Comparison() {
  const [position, setPosition] = useState(50);
  const [view, setView] = useState<"chapter" | "contents">("chapter");
  return <div className="comparison" data-reveal>
    <div className="comparison-tools">
      <div className="segmented" aria-label="Comparison content">
        <button type="button" onClick={() => setView("chapter")} aria-pressed={view === "chapter"}>Chapter</button>
        <button type="button" onClick={() => setView("contents")} aria-pressed={view === "contents"}>Contents</button>
      </div>
    </div>
    <div className="comparison-stage" style={{ "--position": position + "%", "--page-tilt": (position - 50) * .18 + "deg" } as CSSProperties}>
      <div className="compare-layer compare-before">
        <div className="compare-label"><FileText size={14} /> Raw manuscript</div>
        <div key={view} className="compare-paper raw-sheet">
          <div className="raw-file"><FileText size={15} /> the-quiet-between.docx</div>
          {view === "chapter" ? <><p>I. {chapterTitle}</p>{passage.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</> :
            <><p>Contents</p>{contents.map(({ title }) => <p key={title}>{title}</p>)}</>}
        </div>
      </div>
      <div className="compare-layer compare-after">
        <div className="compare-label"><Type size={14} /> Typeset book</div>
        <div key={view} className="compare-paper comparison-paper-typeset">
          <span className="running-header">{bookTitle}</span>
          {view === "chapter" ? <><span>I.</span><h4>{chapterTitle}</h4><p>{passage[0]}</p><p>{passage[1]}</p></> :
            <><h4>Contents</h4>{contents.map(({ title, folio }) => <p className="toc-entry" key={title}><span>{title}</span><i /><span>{folio}</span></p>)}</>}
          <small className="folio">{view === "chapter" ? "1" : "v"}</small>
        </div>
      </div>
      <div className="comparison-line" aria-hidden="true"><span><ChevronsLeftRight size={23} /></span></div>
      <input type="range" min="0" max="100" value={position} onChange={(event) => setPosition(Number(event.target.value))}
        aria-label="Manuscript comparison divider" aria-valuetext={position + "% raw manuscript, " + (100 - position) + "% typeset book"} />
    </div>
  </div>;
}
