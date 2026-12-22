"use client";

import { ArrowUpRight, Check } from "lucide-react";
import { useState } from "react";
import { studioSignInUrl } from "./config";
import { PaymentGatewayModal, type PlanKey } from "./payment-gateway";

type Tier = {
  key: "starter" | PlanKey;
  name: string;
  tagline: string;
  monthly: number;
  yearly: number;
  featured?: boolean;
  badge?: string;
  cta: string;
  features: string[];
};

const tiers: Tier[] = [
  {
    key: "starter",
    name: "Starter",
    tagline: "For solo authors.",
    monthly: 0,
    yearly: 0,
    cta: "Launch Studio",
    features: [
      "DOCX & TXT import",
      "Custom trim & margins",
      "Print PDF & EPUB 3 export",
      "Live page preview",
    ],
  },
  {
    key: "pro",
    name: "Author Pro",
    tagline: "Full layout & validation.",
    monthly: 19,
    yearly: 180,
    featured: true,
    badge: "Popular",
    cta: "Get Author Pro",
    features: [
      "Everything in Starter",
      "Reference Layout Cloner",
      "Roman & Arabic numbering",
      "EPUBCheck validation",
    ],
  },
  {
    key: "team",
    name: "Studio Team",
    tagline: "For publishing teams.",
    monthly: 49,
    yearly: 468,
    cta: "Start Team Plan",
    features: [
      "Everything in Author Pro",
      "Separate author workspaces",
      "Shared layout presets",
      "Background export queue",
    ],
  },
];

export function Pricing() {
  const [annual, setAnnual] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<PlanKey | null>(null);

  return (
    <>
      <div className="pricing-wrap" data-reveal>
        <div className="pricing-billing">
          <div className="segmented pricing-toggle" role="group" aria-label="Billing cycle">
            <button type="button" aria-pressed={!annual} onClick={() => setAnnual(false)}>
              Monthly
            </button>
            <button type="button" aria-pressed={annual} onClick={() => setAnnual(true)}>
              Annual <span className="pricing-save">Save 20%</span>
            </button>
          </div>
        </div>

        <div className="pricing-grid">
          {tiers.map(({ key, name, tagline, monthly, yearly, featured, badge, cta, features }) => {
            const price = annual ? yearly : monthly;
            return (
              <article
                key={name}
                className={featured ? "pricing-card pricing-card-featured" : "pricing-card"}
              >
                <div className="pricing-card-head">
                  <div className="pricing-title-row">
                    <h3>{name}</h3>
                    {badge && <span className="pricing-badge">{badge}</span>}
                  </div>
                  <p>{tagline}</p>
                </div>

                <div className="pricing-price">
                  <strong>${price}</strong>
                  <span>{price === 0 ? "/ forever" : annual ? "/ year (20% off)" : "/ month"}</span>
                </div>

                <ul className="pricing-features">
                  {features.map((item) => (
                    <li key={item}>
                      <Check size={15} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {key === "starter" ? (
                  <a
                    className="button button-outline pricing-cta"
                    href={studioSignInUrl || "#studio-preview"}
                  >
                    {cta} <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    className={featured ? "button button-primary pricing-cta" : "button button-outline pricing-cta"}
                    onClick={() => setCheckoutPlan(key)}
                  >
                    {cta} <ArrowUpRight size={16} aria-hidden="true" />
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </div>

      <PaymentGatewayModal
        open={checkoutPlan !== null}
        initialPlan={checkoutPlan ?? "pro"}
        initialBilling={annual ? "annual" : "monthly"}
        onClose={() => setCheckoutPlan(null)}
      />
    </>
  );
}
