# BOOK Creation Studio landing page

Next.js static site for BOOK Creation Studio by Gentize Innovations. The hero uses Three.js and React Three Fiber. GSAP and ScrollTrigger drive the manuscript walkthrough. Motion powers the interactive preview transitions.

## Local development

Requires Node.js 20.9 or later and npm.

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open the local URL shown in the terminal. For a direct link to the existing Windows Studio, run `../book_publishing_studio/run_web.bat` and set `NEXT_PUBLIC_STUDIO_URL` in `.env.local` to the address printed by that launcher. With the field empty, the page links visitors to its interactive book preview. Social links appear only when configured.

## Production

```powershell
npm run typecheck
npm run build
python -m http.server 3000 --bind 127.0.0.1 --directory out
```

The build produces a self-contained static site in `out/`. The last command is an optional local preview and requires Python 3. Set the public URL variables before building. The site can be served by any static host.

## Source

- `app/` contains the landing page, design system and metadata.
- `components/` contains the 3D book, publishing walkthrough, book preview, comparison, and output demos.
- `public/` contains the cover artwork and site icon.

The interactive examples use a fictional manuscript, *The Quiet Between*. They demonstrate the product workflow in the browser. Book import, typesetting, validation and export run in the separate Studio application.

## Cover artwork

The built-in ImageGen tool generated the folded-paper artwork used in [the cover texture](public/quiet-between.webp). The 3D scene adds the title, typography and binding.

> Create a landscape 3:2 fine art image for the lower illustration on a premium editorial book cover, an abstract impossible sculpture made of dozens of finely folded pale lilac ivory paper pages rising like a billowing breaking wave from a dark deep indigo photographic studio background. Centered folded paper sculpture is crisp with readable individual curved sheets, catches dramatic diffuse side light from above right, some violet paper interleaved. Crop sculpture near the bottom, keep dark upper corners for blending, closely composed, deep almost black violet background. High end art book photograph, tangible paper grain, architectural layered forms, restrained violet tones, no letters, no words, no graphic borders, no books or cover mockups, only the folded paper sculpture photographed head-on. Sophisticated, dramatic, quiet.
