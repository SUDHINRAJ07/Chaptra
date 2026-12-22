import {
  ArrowRight, ArrowUpRight, BookOpen, BookOpenText,
  Check, ChevronsRight, CircleCheck, Columns2, FileText, Fingerprint,
  Heading, Layers3, ListTree, Monitor, ScanLine, Settings2,
} from "lucide-react";
import { EditorialHero } from "@/components/editorial-hero";
import { BookPreview } from "@/components/book-preview";
import { Comparison } from "@/components/comparison";
import { Outputs } from "@/components/outputs";
import { Story, SectionReveals } from "@/components/story";
import { FeatureCard, Footer, Header, MagneticLink, SectionIntro, SectionLabel } from "@/components/ui";
import { studioSignInUrl } from "@/components/config";
import { Architecture } from "@/components/architecture";
import { Faq } from "@/components/faq";
import { Pricing } from "@/components/pricing";

const quality = [
  { title: "Automated structure", icon: ListTree, text: "Assemble the front matter, chapters and linked contents from one manuscript." },
  { title: "Background processing", icon: Settings2, text: "Workers handle pagination and export while the workspace remains responsive." },
  { title: "Two publishing formats", icon: Columns2, text: "Generate print and digital editions from the same reviewed document model." },
  { title: "Print configuration", icon: ScanLine, text: "Set trim size, mirrored margins and page geometry for high-resolution print workflows." },
  { title: "EPUB validation", icon: CircleCheck, text: "Check package structure and navigation, with EPUBCheck when configured." },
  { title: "Manuscript fidelity", icon: Fingerprint, text: "Preserve source order and author numbering, with structure available for review." },
];

export default function Page() {
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <div id="top" />
    <Header />
    <main id="main">
      <EditorialHero />

      <div className="format-rail-band">
        <div className="shell format-rail">
          <div><FileText size={20} /><span><strong>DOCX &amp; TXT</strong><small>Manuscript input</small></span></div>
          <div><Layers3 size={21} /><span><strong>Intelligent typesetting</strong><small>Structure, design &amp; layout</small></span></div>
          <div><BookOpenText size={21} /><span><strong>PDF &amp; EPUB 3</strong><small>Print &amp; digital output</small></span></div>
        </div>
      </div>

      <section className="section shell">
        <div className="section-anchor" id="how-it-works">
          <SectionIntro label="How it works" title={<>From manuscript<br />to masterpiece.</>}>Follow one sample manuscript through the publishing engine, from the first imported paragraph to its print and digital editions.</SectionIntro>
        </div>
        <Story />
      </section>

      <section className="section features-section">
        <div className="shell">
          <div className="section-anchor" id="features">
            <SectionIntro label="Core features" title={<>A complete publishing<br />toolkit.</>}>Structure your manuscript, set the page, and prepare both editions with a workflow built around the book.</SectionIntro>
          </div>
          <div className="feature-grid">
            <FeatureCard title="Autonomous Book Structuring" description="Assemble half title, title, copyright, introduction, chapters, and a linked table of contents." icon={<ListTree size={22} />}>
              <div className="tree-visual"><span><BookOpen size={15} /> The Quiet Between</span><span>Half title</span><span>Copyright</span><span className="tree-active"><ListTree size={14} /> Contents <Check size={14} /></span><span>I. A place for silence</span></div>
            </FeatureCard>
            <FeatureCard title="Intelligent Chapter Numbering" description="Keep Roman numerals and the author’s chapter designations intact." icon={<Heading size={22} />}>
              <div className="chapter-visual"><span>I.</span><span>II.</span><span>III.</span></div>
            </FeatureCard>
            <FeatureCard title="Reference Layout Cloner" description="Estimate trim, margins, gutters, and typography from a reference PDF and apply a matching preset." icon={<ScanLine size={22} />}>
              <div className="clone-visual"><i /><ChevronsRight size={23} /><i /></div>
            </FeatureCard>
            <FeatureCard title="Professional PDF Typesetting" description="Set running headers, folios and mirrored margins for print-ready pages." icon={<FileText size={22} />}>
              <div className="mini-spread"><div><span>THE QUIET BETWEEN</span><i /><i /><i /><small>12</small></div><div><span>A PLACE FOR SILENCE</span><i /><i /><i /><small>13</small></div></div>
            </FeatureCard>
            <FeatureCard title="EPUB 3 Publishing" description="Export reflowable ebooks with structured chapters and linked navigation." icon={<BookOpenText size={22} />}>
              <div className="epub-visual"><div><span>Aa</span><i /><i /><i /></div><div><span>Aa</span><i /><i /></div></div>
            </FeatureCard>
            <FeatureCard title="Responsive Publishing Workspace" description="Run document processing in background workers while you continue working in the Studio." icon={<Monitor size={22} />}>
              <div className="queue-visual"><span><Check size={16} /> Structure assembled</span><span><Check size={16} /> Contents linked</span><span><Settings2 size={16} /> Rendering pages <i /></span></div>
            </FeatureCard>
          </div>
        </div>
      </section>

      <section className="section shell">
        <div className="section-anchor" id="studio-preview" tabIndex={-1}>
          <SectionIntro label="Interactive book preview" title={<>Step inside the finished book.</>}>Flip through the sample, try a different layout, or switch to a facing-page spread.</SectionIntro>
        </div>
        <BookPreview />
      </section>

      <section className="section comparison-section">
        <div className="shell">
          <SectionIntro label="Before & after" title={<>See what typesetting changes.</>}>Drag the divider to compare the original manuscript with the typeset chapter. Look for the page margins, chapter hierarchy, and running furniture.</SectionIntro>
          <Comparison />
        </div>
      </section>

      <section className="section shell outputs-section">
        <div className="section-anchor" id="publishing-outputs">
          <SectionIntro label="Publishing outputs" title={<>One book. Two editions.</>}>See how the same manuscript becomes a fixed-layout PDF for print and a reflowable EPUB 3 for digital reading.</SectionIntro>
        </div>
        <Outputs />
      </section>

      <section className="section technology-section">
        <div className="shell">
          <div className="section-anchor" id="technology">
            <SectionIntro label="Engineering & technology" title={<>Built for precision.<br />Engineered for publishing.</>}>A shared document model carries the same reviewed structure, source order, and navigation into both formats.</SectionIntro>
          </div>
          <Architecture />
        </div>
      </section>

      <section className="section shell">
        <SectionIntro label="Performance & quality" title={<>Built for the work of publishing.</>}>From first import to final review, the Studio keeps structure, page design and export settings in one place.</SectionIntro>
        <div className="quality-grid">
          {quality.map(({ title, icon: Icon, text }) => <article key={title} data-reveal><Icon size={21} /><div><h3>{title}</h3><p>{text}</p></div></article>)}
        </div>
      </section>

      <section className="section pricing-section">
        <div className="shell">
          <div className="section-anchor" id="pricing">
            <SectionIntro label="Pricing" title={<>Simple plans for<br />every book.</>}>Start writing locally or scale across teams.</SectionIntro>
          </div>
          <Pricing />
        </div>
      </section>

      <section className="final-section">
        <div className="final-cta">
          <div className="final-art" aria-hidden="true" />
          <div className="shell final-cta-inner">
            <div className="section-anchor" id="about">
              <SectionLabel>Developed by Gentize Innovations</SectionLabel>
            </div>
            <h2>Your next book starts here.</h2>
            <p>From raw manuscripts to professional publishing outputs, experience a more streamlined way to create books.</p>
            <div className="hero-actions">
              <MagneticLink href={studioSignInUrl || "#studio-preview"}>{studioSignInUrl ? "Launch Chaptera Studio" : "Try the book preview"} <ArrowUpRight size={19} /></MagneticLink>
              <a className="button button-outline" href="#features">Explore Features <ArrowRight size={17} /></a>
            </div>
          </div>
        </div>
      </section>

      <section className="section faq-section">
        <div className="shell">
          <div className="section-anchor" id="faq">
            <SectionIntro label="FAQ" title={<>Frequently asked<br />questions.</>}>Common questions about importing manuscripts, designing layouts, and exporting print and digital editions.</SectionIntro>
          </div>
          <Faq />
        </div>
      </section>
    </main>
    <Footer />
    <SectionReveals />
  </>;
}
