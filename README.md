# Three Sinha Solar – threesinhasolar.lk

Static Astro rebuild of the old WordPress site at https://www.threesinhasolar.lk.
Same approach as `threesinha.lk`: no CMS, and everything that was dynamic in WordPress now lives in JSON under `src/data/`.

## Stack

- [Astro](https://astro.build) (static output)
- Tailwind CSS v4 (via `@tailwindcss/vite`)
- No UI framework. The three calculators are small TypeScript scripts.

## Getting started

```bash
npm install
npm run fetch-assets   # downloads images/PDFs from the live site into public/ (run once)
npm run dev            # http://localhost:4321
npm run build          # outputs to dist/
```

### Assets (`npm run fetch-assets`)

Every `/wp-content/uploads/...` path used anywhere in `src/` is downloaded from the live site into
`public/wp-content/uploads/...`, keeping **the same paths**. Old image and brochure links shared on
Facebook or WhatsApp therefore keep working after the switch.

- Only missing files are downloaded. Use `npm run fetch-assets -- --force` to re-download everything.
- Commit `public/wp-content/` once it's downloaded. The live WordPress site won't be around forever.

## Where things live

| What | File |
| --- | --- |
| Nav, footer, contact details, social links | `src/data/site.json` |
| Home page text, gallery, features | `src/data/home.json` |
| About page (story, team, awards, affiliates, testimonials, stats) | `src/data/about.json` |
| Events & blog posts | `src/data/posts.json` |
| YouTube videos on About | `src/data/youtube.json` |
| On Grid / Off Grid / Hybrid product pages + brand texts | `src/data/products.json` |
| Data sheet pages | `src/data/datasheets.json` |
| OPEX page text | `src/data/opex.json` |
| Calculator constants (rates, inverter plans, batteries) | `src/data/calculators.json` |
| Showrooms (About + Contact) | `src/data/showrooms.json` |
| Calculator maths | `src/lib/calc.ts` |

### Adding an event or blog post

Add an object to `src/data/posts.json` with `category` set to `"events"` or `"blogs"`.
`content` is a list of blocks: `{ "type": "p", "text": "..." }`, `{ "type": "h3", "text": "..." }`,
`{ "type": "img", "src": "..." }` or `{ "type": "gallery", "images": [...] }`.
The post appears at `/events/<slug>/` or `/blogs/<slug>/`.

## Routes

| Old WordPress URL | New |
| --- | --- |
| `/`, `/about/`, `/events/`, `/blogs/`, `/contact/` | same |
| `/solar-systems/` (On Grid), `/off-grid/`, `/hybrid/` | same |
| `/opex/`, `/opex-offgrid/`, `/opex-hybrid/` | same |
| `/solar-systems/data-sheets/`, `-offgrid/`, `-hybrid/` | same |
| `/2023/02/10/...` post URLs | redirect to `/events/<slug>/` or `/blogs/<slug>/` (see `astro.config.mjs`) |

## Calculators

The old site had three React plugins (`twc-solar-calculator`, `twc-opex-calculator`,
`twc-opex-calculator-offgrid`). They're now Astro components with the maths ported line for line into
`src/lib/calc.ts`. The port was checked against the original minified code and gives identical results.

- **Solar calculator**: home page (`/#solar-calculator`)
- **OPEX On Grid**: `/opex/` and `/opex-hybrid/`
- **OPEX Off Grid**: `/opex-offgrid/` and `/opex-hybrid/`

The old solar plugin also contained a half-built "Loan calculator" that no button ever opened.
It was left out.

## Contact form

WPForms doesn't work on a static site. The form in `src/pages/contact.astro`:

- POSTs JSON `{ name, email, message }` to `PUBLIC_CONTACT_ENDPOINT` if that's set in `.env` (see `.env.example`)
- otherwise opens the visitor's email app addressed to `sales@threesinhasolar.lk`.

## Content carried over as-is (needs the client's input)

These issues are on the live site too. They were copied rather than invented:

- "Why choose…" boxes on the product and OPEX pages are still **lorem ipsum**.
- About page "Stats about us" are all **0**.
- About says both "40-year" and "52-years" legacy.
- Off Grid / Hybrid data sheet thumbnails link to **unrelated PDFs** (e.g. Canadian Solar → a Leapton PDF;
  batteries → the Hager isolator PDF). Three battery sheets have no PDF at all.
- On Grid module "View Data Sheet" buttons point at the SMA section. On Off Grid/Hybrid, the buttons now go to
  each brand's own section instead of all going to `#canadian-solar`.
- The SMA "Visit Brand Website" button links to Phono Solar's site.
- The OPEX On Grid calculator labels monthly generation as "KVA" (probably meant kWh).
