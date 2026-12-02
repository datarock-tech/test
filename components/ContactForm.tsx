'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Icon } from './Icon';
import { TLink } from './transition';
import { validateEnquiry, INTERESTS, LIMITS, type EnquiryErrors } from '@/lib/enquiry';
import { WEB3FORMS_ENDPOINT, WEB3FORMS_ACCESS_KEY, USES_RELAY, FORM_READY } from '@/lib/web3forms';
import { products } from '@/lib/content';
import { site } from '@/lib/site';

type Status = { kind: 'ok' | 'err'; text: string } | null;

const MIN_FILL_MS = 3000;          // a person can't fill the form faster than this; bots do
const COOLDOWN_MS = 60_000;        // one enquiry per minute from the same browser
const COOLDOWN_KEY = 'dr-enquiry-sent';

const readCooldown = () => { try { return Number(localStorage.getItem(COOLDOWN_KEY)) || 0; } catch { return 0; } };
const writeCooldown = () => { try { localStorage.setItem(COOLDOWN_KEY, String(Date.now())); } catch { /* storage unavailable */ } };

export default function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const started = useRef(0);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<Status>(null);
  const [sending, setSending] = useState(false);

  // Remember when the form appeared, and preselect a product from "Request a demo" links (?product=...).
  useEffect(() => {
    started.current = Date.now();
    const id = new URLSearchParams(window.location.search).get('product');
    const match = products.find(p => p.id === id);
    const select = form.current?.elements.namedItem('service') as HTMLSelectElement | null;
    if (match && select) select.value = match.name;
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const fd = new FormData(f);
    const value = (k: string) => String(fd.get(k) ?? '').trim();
    const errs = validateEnquiry({ name: value('name'), email: value('email'), message: value('message') });
    setErrors(errs);
    setStatus(null);
    const first = (['name', 'email', 'message'] as const).find(k => errs[k]);
    if (first) { (f.elements.namedItem(first) as HTMLElement | null)?.focus(); return; }

    // Spam trap: people never see this box, bots tick it. Show success so the bot moves on, send nothing.
    if (fd.get('botcheck')) { f.reset(); setStatus({ kind: 'ok', text: 'Enquiry sent. Our team will reply to the email address you gave.' }); return; }
    if (Date.now() - started.current < MIN_FILL_MS) { setStatus({ kind: 'err', text: 'Please check your details, then select Send enquiry again.' }); started.current = 0; return; }
    if (Date.now() - readCooldown() < COOLDOWN_MS) { setStatus({ kind: 'err', text: 'You’ve just sent an enquiry. Please wait a minute before sending another.' }); return; }
    if (!FORM_READY) { setStatus({ kind: 'err', text: `Our enquiry form isn’t connected yet. Email ${site.email} and we’ll reply.` }); return; }

    // Build exactly the fields Web3Forms expects (same names and subject format as the previous site).
    const data = new FormData();
    if (!USES_RELAY) data.append('access_key', WEB3FORMS_ACCESS_KEY);
    data.append('from_name', 'DataRock website');
    for (const k of ['name', 'email', 'phone', 'company', 'service', 'message']) data.append(k, value(k));
    const co = value('company');
    data.append('subject', `New website enquiry: ${value('service')} from ${value('name')}${co ? ` (${co})` : ''}`);

    setSending(true);
    try {
      const res = await fetch(WEB3FORMS_ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
      const j = await res.json().catch(() => ({ success: false })) as { success?: boolean; message?: string };
      if (!j.success) {
        setStatus({ kind: 'err', text: `Your enquiry didn’t send. ${j.message ? `${j.message} ` : ''}Try again, or email ${site.email}.` });
        return;
      }
      writeCooldown();
      f.reset();
      setStatus({ kind: 'ok', text: 'Enquiry sent. Our team will reply to the email address you gave.' });
    } catch {
      setStatus({ kind: 'err', text: `Your enquiry didn’t send because the connection failed. Check your connection and try again, or email ${site.email}.` });
    } finally {
      setSending(false);
    }
  }

  const field = (name: 'name' | 'email' | 'message') => ({
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `e-${name}` : undefined
  });

  return (
    <form className="form" ref={form} noValidate onSubmit={onSubmit} data-fade="">
      <h2>Start a project</h2>
      <noscript><p className="status err">This form needs JavaScript. Please email us at {site.email}.</p></noscript>
      <div className="frow">
        <div className="field">
          <label htmlFor="f-name">Name</label>
          <input id="f-name" name="name" autoComplete="name" required maxLength={LIMITS.name} {...field('name')} />
          {errors.name && <p className="error" id="e-name">{errors.name}</p>}
        </div>
        <div className="field">
          <label htmlFor="f-email">Work email</label>
          <input id="f-email" name="email" type="email" autoComplete="email" required maxLength={LIMITS.email} {...field('email')} />
          {errors.email && <p className="error" id="e-email">{errors.email}</p>}
        </div>
      </div>
      <div className="frow">
        <div className="field">
          <label htmlFor="f-phone">Phone <span className="opt">(optional)</span></label>
          <input id="f-phone" name="phone" type="tel" autoComplete="tel" maxLength={LIMITS.phone} />
        </div>
        <div className="field">
          <label htmlFor="f-company">Company <span className="opt">(optional)</span></label>
          <input id="f-company" name="company" autoComplete="organization" maxLength={LIMITS.company} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="f-interest">I’m interested in</label>
        <select id="f-interest" name="service" defaultValue={INTERESTS[0]}>
          {INTERESTS.map(o => <option key={o}>{o}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="f-details">Project details</label>
        <textarea id="f-details" name="message" required maxLength={LIMITS.message} {...field('message')} />
        {errors.message && <p className="error" id="e-message">{errors.message}</p>}
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor="f-botcheck">Leave this unchecked</label>
        <input id="f-botcheck" name="botcheck" type="checkbox" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="ffoot">
        <small>By sending this form you agree to our <TLink href="/legal/#privacy">privacy policy</TLink>.</small>
        <button className="btn btn-primary" type="submit" data-magnetic="" disabled={sending}>
          <span className="btn-t">{sending ? 'Sending…' : 'Send enquiry'}</span>
          <span className="btn-i"><Icon name="arrow" /><Icon name="arrow" /></span>
        </button>
      </div>
      <p className={`status${status ? ` ${status.kind}` : ''}`} role="status" aria-live="polite">
        {status?.kind === 'ok' && (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        )}
        {status && <span>{status.text}</span>}
      </p>
    </form>
  );
}
