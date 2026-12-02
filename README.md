# DataRock Technologies website

The website for [datarocktech.com](https://www.datarocktech.com), built with Next.js, TypeScript, GSAP and Lenis,
exported as static files and hosted on GitHub Pages.

**To deploy, read [DEPLOYMENT.md](DEPLOYMENT.md).** It covers the one-time GitHub and DNS setup, how the
Web3Forms key is protected, the security policy, and how to check a deployment.

## Quick start

```bash
npm ci
cp .env.example .env.local      # optional: only needed to test real enquiry sending
npm run dev                     # http://localhost:3000
npm run build                   # static site in ./out (security policy added automatically)
npm run preview                 # serve ./out locally
```

Requires Node.js 20.9 or newer. Pushing to `main` deploys automatically through `.github/workflows/deploy.yml`.

## What was verified before handover

Tested in a real browser against the static build, served the way GitHub Pages serves it:
- 30 automated checks pass: every page, menus, page transitions, product "Request a demo" preselection,
  the enquiry form (sending, rejection, connection failure, spam trap, flood and bot guards), the policy page,
  the branded 404 page, reduced-motion mode, and layouts at 1440, 1024, 768 and 390 px wide
- Zero Content Security Policy violations across all pages and navigations
- Zero axe accessibility violations (WCAG 2.2 AA rules) on every page at desktop and mobile sizes
- The deployment's key guard was tested for a missing, a malformed and a committed key

## Editing content

| What | Where |
|---|---|
| Company name, tagline, contact details, address, social links | `lib/site.ts` |
| Services, starting points, stats, products, process, careers | `lib/content.ts` |
| Privacy, terms, cookie and refund policies | `lib/legalDrafts.ts` |
| Page sections | `components/sections.tsx` |
| Colours, spacing, typography | tokens at the top of `app/globals.css` |

Product launch screens are in `public/products/`. Replace them with real app screenshots when available.

## Enquiry form (Web3Forms)

Enquiries go straight from the visitor's browser to Web3Forms, which emails them to your inbox. They use the
same field names and subject line as the previous site, so emails arrive in the same format.

The access key is **never stored in this repository**. It comes from the `WEB3FORMS_ACCESS_KEY` GitHub secret at
build time, is never written into page HTML, and the deployment fails if the key is ever committed.
See section 3 of DEPLOYMENT.md for the full protection and its limits.

## Project structure

```
app/                         Pages (one folder per address), icons, sitemap, robots
components/                  Header, footer, sections, hero canvas, tabs, enquiry form
components/transition.tsx    Page-transition curtain and internal links
components/PageMotion.tsx    Entrance and scroll animations (each section set up as it approaches)
lib/                         Site details, content, policy text, Web3Forms settings, logo shapes
public/                      Brand files, product screens, CNAME
scripts/postbuild.mjs        Adds the security policy to every page and checks the key isn't in any page
.github/workflows/deploy.yml Build and publish to GitHub Pages (actions pinned to commit SHAs)
.github/dependabot.yml       Weekly update pull requests for actions and packages
```

## Design system

- **Brand colours** from the logo: crimson `#E12A56`, amber `#FCB041`, teal `#1DAC92`, charcoal `#333333`.
  Buttons use a deeper crimson `#C81E4D` so white text stays readable.
- **Motif:** the three bars of the DataRock mark (exact traced shapes) mark each section, rise beside the
  "Our approach" statement and stand behind the closing call to action.
- **Fonts:** IBM Plex Sans (body) and Schibsted Grotesk (headings), self-hosted from `app/fonts/` under the
  SIL Open Font License (licence files included).
- **Cursor:** the DataRock mark as a native cursor; form fields keep the normal text cursor.
- **Motion** respects the visitor's "reduce motion" setting: content shows immediately with no loader or scroll animation.
