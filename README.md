# BLOOM — The Art of Flowers

A self-contained, mobile-responsive creative floral website inspired by the supplied BLOOM tutorial. No backend, API keys, paid asset generator, database or real checkout is required.

## Run locally
Open `index.html` in Chrome, Edge or Firefox. Or start a local server from this folder:

```bash
python -m http.server 8000
```
Then visit http://localhost:8000.

## Deploy to Vercel
1. Extract the ZIP and upload the contents of `bloom-project/` to a new GitHub repository (index.html should be in the repository root).
2. At https://vercel.com/new, import that repository.
3. Framework Preset: **Other**. Leave Build Command and Output Directory unset/default. Deploy.
4. Open the resulting Vercel URL. No environment variables or npm installation are necessary.

Alternatively use `npx vercel` from the project folder, select Other/no build, and follow the prompts.

## Interactions
- Switch between six flower worlds with arrows, swipe/drag or keyboard arrows.
- Scroll to open the illustrated rose; scroll back to reverse.
- Scroll the horizontal collection gallery or use its arrows.
- Add/remove up to 12 stems, reset, choose wrapping palette, wrap/unwrap, save as PNG.
- Editorial flower meanings, occasions, petal finale and footer.

## Implementation notes
The tutorial requested Next.js, React, TypeScript, GSAP and Higgsfield assets. This delivery uses native HTML/CSS/JavaScript, Canvas particles, SVG scroll-controlled bloom, and original procedural WebP botanical illustrations. This is an intentional lightweight, dependency-free implementation, not an exact photorealistic reproduction. Google Fonts are optional (system font fallbacks are provided). No actual purchases or ordering are implemented. No third-party image service is used. Source art generator included in `tools/` for editing/regeneration (requires Python, Pillow and CairoSVG).
