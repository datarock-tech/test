# Deploying datarocktech.com on GitHub Pages

The site is a Next.js project exported as static files. A GitHub Actions workflow builds it and publishes it to
GitHub Pages on every push to `main`. No server is involved.

In the commands below, replace `OWNER` with the GitHub user or organisation that owns the repository and `REPO`
with the repository name.

```
push to main ──> GitHub Actions: check key ─> npm ci ─> next build ─> add security policy ─> publish to Pages
                                                                         (scripts/postbuild.mjs)
```

---

## 1. One-time setup

### 1.1 Rotate the Web3Forms access key (do this first)
The current site has its access key written in plain text in `index.html`, so it is in the public repository and
its git history. Removing it from the files does not remove it from history. Create a fresh key instead:

1. Sign in to Web3Forms and create a new access key for the same inbox (or regenerate the existing one).
2. Keep the new key ready for step 1.2. Don't paste it into any file.
3. Once the new site is live and a test enquiry has arrived, delete the old key in the Web3Forms dashboard.

### 1.2 Store the key as a GitHub secret
Repository **Settings → Secrets and variables → Actions → New repository secret**

| Name | Value |
|---|---|
| `WEB3FORMS_ACCESS_KEY` | the new access key |

Secrets are encrypted, hidden from logs and never stored in the repository. The workflow refuses to deploy if
the secret is missing, malformed, or if the key's value appears in any committed file.

### 1.3 Switch GitHub Pages to deploy from Actions
Repository **Settings → Pages**
- **Source:** GitHub Actions (instead of "Deploy from a branch")
- **Custom domain:** `www.datarocktech.com`. With Actions deployments the domain is stored here; the `CNAME`
  file is kept in `public/` only as a record.
- Tick **Enforce HTTPS** once the certificate is issued (can take up to 24 hours after a DNS change)

### 1.4 Restrict who can deploy
**Settings → Environments → github-pages**: under deployment branches, allow `main` only. Combined with the
branch rules below, only reviewed changes can reach the live site.

### 1.5 Protect the `main` branch
**Settings → Rules → Rulesets → New branch ruleset** targeting `main`:
- Require a pull request before merging, with at least one approval
- Block force pushes
- Restrict deletions

### 1.6 Account and repository security
- **Verify the domain** (prevents domain takeover): account or organisation **Settings → Pages → Add a domain**,
  enter `datarocktech.com`, add the TXT record GitHub shows, then **Verify**.
- **Require two-factor authentication** for everyone with access.
- **Settings → Code security:** enable Dependabot alerts, Secret scanning and Push protection.
- Review **Collaborators**, **Deploy keys**, **Webhooks** and installed **GitHub Apps**; remove anything unused.
- `.github/dependabot.yml` opens weekly pull requests to update the pinned actions and npm packages. Review before merging.

### 1.7 DNS records (at your domain registrar)

| Type | Host | Value |
|---|---|---|
| CNAME | `www` | `OWNER.github.io` |
| A | `@` | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (four records) |
| AAAA | `@` | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` (four records) |
| TXT | `_github-pages-challenge-OWNER` | value from step 1.6 |
| CAA (optional) | `@` | `0 issue "letsencrypt.org"` |

- Never point a wildcard record (`*`) at GitHub; it lets others claim subdomains.
- If other services on the domain use a different certificate authority, add a CAA record for it as well.

---

## 2. Replacing the old site in the repository

```bash
git clone https://github.com/OWNER/REPO.git
cd REPO
git checkout -b new-website
git rm -r --quiet .                       # remove the old site (index.html, images, CNAME)
# copy the contents of this project into the folder, including the hidden .github folder,
# but NOT node_modules, .next, out or any .env.local file
git add -A
git status                                # check the list: no .env files, no out/ folder
git commit -m "Launch redesigned DataRock website"
git push -u origin new-website
gh pr create --fill                       # review, then merge into main to deploy
```

After merging, follow the run under the repository's **Actions** tab. The site is live when the **Deploy** job is green.

---

## 3. How the Web3Forms key is protected

| Layer | What it does |
|---|---|
| Not in the code | The key exists only as the `WEB3FORMS_ACCESS_KEY` secret and is added at build time. `.env*` files are git-ignored. |
| Leak guard | Every deployment checks that the key's value isn't committed anywhere and fails if it is (only the file name is printed, never the key). |
| Not in page HTML | The key is never written into a form field. It is added to the request only when a visitor sends an enquiry, keeping it away from bots that scrape form markup for keys. The build checks this on every deploy. |
| Abuse guards | Hidden spam-trap field, a minimum fill time (instant submissions are held back), one enquiry per minute per browser, and length limits on every field. |
| Security policy | Enquiry data can only be sent to Web3Forms (`connect-src` and `form-action`), so even injected code couldn't send it elsewhere. |
| Rotation | If the key is ever abused, create a new one, update the secret, and re-run the workflow. No code change is needed. |

**The limit of a static site.** GitHub Pages only serves files, so the visitor's browser has to send the key
to Web3Forms itself, and someone inspecting their own browser's network traffic can see it. Web3Forms designs
keys for this: a key can only deliver messages to the inbox registered with it, and it cannot read, change or
delete anything. In your Web3Forms dashboard, also check which spam protection, CAPTCHA and domain-restriction
options your plan offers, and turn them on.

**Optional: hiding the key completely.** A small relay, such as a free Cloudflare Worker at `forms.datarocktech.com`,
can hold the key server-side, check a CAPTCHA token (for example Cloudflare Turnstile), limit request rates, and
forward enquiries to Web3Forms. The site already supports this: set the `NEXT_PUBLIC_FORM_ENDPOINT` build variable
to the relay's address, and the browser stops sending the key. The security policy updates automatically to
allow the relay. This needs a Cloudflare account.

---

## 4. Security policy and headers

GitHub Pages cannot send custom HTTP headers, so `scripts/postbuild.mjs` adds a Content Security Policy
`<meta>` tag to every generated page after each build. It:
- allows scripts only from the site itself, plus each page's own inline scripts identified by their SHA-256
  fingerprints (recalculated on every build, so no manual updates are needed);
- allows fonts, images and styles only from the site itself; fonts and libraries are bundled, with no CDNs and no Google Fonts;
- allows enquiry data to go only to Web3Forms (or the relay, if configured);
- stops the build if a page contains inline event handlers or `javascript:` links, which would weaken the policy.

A referrer policy (`strict-origin-when-cross-origin`) is also set on every page.

What a `<meta>` tag cannot provide on GitHub Pages:

| Protection | Header | Note |
|---|---|---|
| Force HTTPS in browsers | `Strict-Transport-Security` | Check what GitHub sends with the command in section 5 |
| Prevent other sites framing yours | `X-Frame-Options` / `frame-ancestors` | `frame-ancestors` is ignored in a `<meta>` tag |
| Restrict browser features | `Permissions-Policy` | |

To add these, put Cloudflare (free plan) in front of GitHub Pages: move DNS to Cloudflare, set SSL/TLS to
**Full (strict)**, enable the proxy only after GitHub has issued the certificate, and add the headers with a
Transform Rule (modify response header).

---

## 5. Checking a deployment

```bash
# GitHub Pages status, custom domain and HTTPS
gh api repos/OWNER/REPO/pages

# DNS
dig +short www.datarocktech.com CNAME          # expect OWNER.github.io.
dig +short datarocktech.com A                  # expect the four 185.199.x.153 addresses
dig +short datarocktech.com AAAA               # expect the four 2606:50c0:800x::153 addresses
dig +short TXT _github-pages-challenge-OWNER.datarocktech.com

# HTTPS and redirects
curl -sI http://www.datarocktech.com | head -n 3     # expect 301 to https
curl -sI https://datarocktech.com | head -n 3        # expect 301 to https://www.datarocktech.com/
curl -sI https://www.datarocktech.com | grep -i -E "^HTTP|strict-transport-security"

# The key must not be in the page HTML (should print 0)
curl -s https://www.datarocktech.com/contact/ | grep -c "access_key"
```

After each launch:
- Send **one** test enquiry from the live site and confirm it arrives.
- Open the site in a private window with the browser console open (F12). There should be no red
  "Content Security Policy" errors on any page.
- In Google Search Console, confirm the property is still verified and submit
  `https://www.datarocktech.com/sitemap.xml`.

---

## 6. Local development

```bash
npm ci
cp .env.example .env.local      # add a key here only if you need to test real sending; never commit it
npm run dev                     # http://localhost:3000
npm run build                   # static site in ./out, with the security policy added
npm run preview                 # serve ./out locally
```

Without a key, the site works normally and the form asks visitors to email instead.

---

## 7. Before launch

- **Policy drafts:** have them reviewed by your legal adviser. Check these statements against how the site actually works:
  - Privacy and cookie policies say the site uses Google Analytics and `_ga` cookies. The site has no Google
    Analytics installed. Either add it (with whatever consent notice your adviser recommends) or remove those statements.
  - The cookie policy says fonts load from Google Fonts. Fonts are now served from your own domain, so that paragraph no longer applies.
  - The privacy policy's list of service providers doesn't mention form processing (Web3Forms receives enquiry details).
  - The refund policy's 40% advance, subscription terms and response times should match your actual terms.
- **"Be one of our first clients":** confirm you can honour each commitment listed (fixed quotes, weekly demos, code ownership, support).
- **`security.txt`:** choose a contact address for security reports, then add `public/.well-known/security.txt`
  and set `include-hidden-files: true` on the **Upload site** step in `.github/workflows/deploy.yml`
  (the upload skips folders starting with a dot unless told otherwise).
