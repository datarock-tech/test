// Runs after `next build` (static export). GitHub Pages cannot send HTTP security headers, so this:
//  1. adds a Content Security Policy <meta> to every page, allowing only that page's own inline scripts (by hash),
//  2. refuses to finish if a page contains inline event handlers or javascript: URLs (they would bypass the policy),
//  3. checks the Web3Forms access key never appears in page HTML or page data (only in the form's script bundle).
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const OUT = 'out';
const FORM_ORIGIN = 'https://api.web3forms.com';
const relay = process.env.NEXT_PUBLIC_FORM_ENDPOINT ? new URL(process.env.NEXT_PUBLIC_FORM_ENDPOINT).origin : null;
const formOrigins = [FORM_ORIGIN, relay].filter(Boolean).join(' ');
const key = (process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY || '').trim();

const fail = msg => { console.error(`\npostbuild: ${msg}\n`); process.exit(1); };
if (!existsSync(OUT)) fail('no ./out folder. Run `next build` first.');

const walk = dir => readdirSync(dir).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(OUT);
const sha = s => `'sha256-${createHash('sha256').update(s, 'utf8').digest('base64')}'`;

let pages = 0;
for (const file of files.filter(f => f.endsWith('.html'))) {
  let html = readFileSync(file, 'utf8');
  if (html.includes('http-equiv="Content-Security-Policy"')) fail(`${file} already has a policy. Build from a clean ./out.`);
  if (/<[^>]+\son[a-z]+\s*=/i.test(html)) fail(`${file} has an inline event handler (onclick= etc.), which the policy would block.`);
  if (/javascript:/i.test(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ''))) fail(`${file} contains a javascript: URL.`);
  const hashes = new Set();
  for (const m of html.matchAll(/<script\b(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/type=["']?application\/(ld\+)?json/i.test(m[1])) continue;   // data blocks never execute
    if (m[2].trim()) hashes.add(sha(m[2]));
  }
  const policy = [
    "default-src 'self'",
    `script-src 'self' ${[...hashes].join(' ')}`.trim(),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self' ${formOrigins}`,
    `form-action ${formOrigins}`,
    "base-uri 'self'",
    "object-src 'none'",
    "frame-src 'none'",
    "manifest-src 'self'",
    "upgrade-insecure-requests"
  ].join('; ');
  const anchor = '<meta charSet="utf-8"/>';
  if (!html.includes(anchor)) fail(`${file} has no ${anchor}; cannot place the policy first in <head>.`);
  html = html.replace(anchor, `${anchor}<meta http-equiv="Content-Security-Policy" content="${policy}"/>`);
  writeFileSync(file, html);
  pages++;
}

if (key) {
  const inPages = files.filter(f => /\.(html|txt|json|xml)$/.test(f) && readFileSync(f, 'utf8').includes(key));
  if (inPages.length) fail(`the Web3Forms key appears in page files: ${inPages.map(f => relative(OUT, f)).join(', ')}`);
  const inScripts = files.filter(f => f.endsWith('.js') && readFileSync(f, 'utf8').includes(key));
  console.log(`postbuild: Web3Forms key present only in the form's script bundle (${inScripts.length} file).`);
} else if (!relay) {
  console.warn('postbuild: WARNING NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY is not set. The enquiry form will ask visitors to email instead.');
}
if (!existsSync(join(OUT, '.nojekyll'))) writeFileSync(join(OUT, '.nojekyll'), '');
console.log(`postbuild: security policy added to ${pages} pages.`);
