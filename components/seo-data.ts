export const seoTitle = "BOOK Creation Studio | Chaptera — Automated Typesetting & Publishing";

export const seoDescription =
  "Turn DOCX and TXT manuscripts into print-ready PDF and reflowable EPUB 3 books. Automated book typesetting, structuring, and layout for authors by Chaptera.";

export const seoKeywords = [
  "Chaptera",
  "BOOK Creation Studio",
  "Chaptera Publishing Studio",
  "Gentize Innovations",
  "book creation",
  "book creation software",
  "book publishing",
  "book publishing studio",
  "book publishing platform",
  "Google book publishing",
  "self publishing tools for authors",
  "author book publishing software",
  "automated book publishing",
  "automated book typesetting",
  "book typesetting software",
  "book interior formatting",
  "book layout software",
  "DOCX to book converter",
  "Word manuscript to book",
  "TXT to book converter",
  "manuscript formatting tool",
  "autonomous book structuring",
  "book front matter generator",
  "linked table of contents generator",
  "intelligent chapter numbering",
  "Roman numeral chapter formatting",
  "reference PDF layout cloner",
  "print-ready PDF book generator",
  "print on demand book formatting",
  "mirrored margins and running headers",
  "facing page spread preview",
  "reflowable EPUB 3 generator",
  "DOCX to EPUB 3",
  "ebook creation studio",
  "ebook formatting for authors",
  "EPUBCheck validation",
];

export const faqs = [
  {
    question: "What manuscript formats can I import?",
    answer:
      "You can import Microsoft Word (.docx) and plain text (.txt) files in their original chapter and heading order.",
  },
  {
    question: "What publishing formats does Chaptera export?",
    answer:
      "You can export both a print-ready PDF and a reflowable EPUB 3 ebook from the same reviewed manuscript.",
  },
  {
    question: "Can I customize page size, margins, and fonts?",
    answer:
      "Yes. You can pick preset book sizes or enter custom trim width and height in pt, in, mm, or cm along with margins and typography.",
  },
  {
    question: "How does the Reference Layout Cloner work?",
    answer:
      "Upload a reference PDF and the Studio estimates its trim size, margins, and typography so you can apply a matching preset.",
  },
  {
    question: "Can I edit front matter and chapter numbering?",
    answer:
      "Yes. You can organize half title, copyright, introduction, and linked contents pages, and customize chapter and page numbering rules.",
  },
];

export function buildStructuredData(siteUrl?: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "Gentize Innovations",
        ...(siteUrl ? { url: siteUrl } : {}),
      },
      {
        "@type": "SoftwareApplication",
        name: "Chaptera — BOOK Creation Studio",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web, Windows",
        description: seoDescription,
        keywords: seoKeywords.join(", "),
        creator: {
          "@type": "Organization",
          name: "Gentize Innovations",
        },
        featureList: [
          "DOCX and UTF-8 TXT manuscript import",
          "Semantic parsing and autonomous book structuring",
          "Intelligent Roman and Arabic chapter numbering",
          "Reference PDF layout estimation and cloning",
          "Print-ready fixed-layout PDF typesetting",
          "Reflowable EPUB 3 generation with EPUBCheck validation",
        ],
        offers: [
          { "@type": "Offer", name: "Starter", price: "0", priceCurrency: "USD" },
          { "@type": "Offer", name: "Author Pro", price: "19", priceCurrency: "USD" },
          { "@type": "Offer", name: "Studio Team", price: "49", priceCurrency: "USD" },
        ],
        ...(siteUrl ? { url: siteUrl } : {}),
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: {
            "@type": "Answer",
            text: answer,
          },
        })),
      },
    ],
  };
}
