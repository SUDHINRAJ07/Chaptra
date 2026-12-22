"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { faqs } from "./seo-data";

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="faq-list" data-reveal>
      {faqs.map(({ question, answer }, index) => {
        const isOpen = openIndex === index;
        const panelId = `faq-panel-${index}`;
        const num = String(index + 1).padStart(2, "0");

        return (
          <article className="faq-item" key={question} data-open={isOpen ? "true" : "false"}>
            <h3 className="faq-heading">
              <button
                type="button"
                className="faq-trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
              >
                <span className="faq-index" aria-hidden="true">{num}</span>
                <span className="faq-question">{question}</span>
                <span className="faq-chevron" aria-hidden="true">
                  <ChevronDown size={18} />
                </span>
              </button>
            </h3>
            <div className="faq-panel" id={panelId} hidden={!isOpen}>
              <p>{answer}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
