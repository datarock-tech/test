import { TLink } from './transition';
import BackToTop from './BackToTop';
import { services, products, legal } from '@/lib/content';
import { site } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-grid">
          <div className="ftr-about">
            <TLink className="logo" href="/" aria-label="DataRock Technologies home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-full-light.png" alt="" width={253} height={56} loading="lazy" />
            </TLink>
            <p>{site.tagline}. Enterprise software, web, mobile and cloud solutions from Kochi, Kerala.</p>
          </div>
          <div>
            <h2>Services</h2>
            <ul>{services.map(s => <li key={s.id}><TLink href={`/services/#${s.anchor}`}>{s.name}</TLink></li>)}</ul>
          </div>
          <div>
            <h2>Products</h2>
            <ul>{products.map(p => <li key={p.id}><TLink href={`/products/#${p.id}`}>{p.name}</TLink></li>)}</ul>
          </div>
          <div>
            <h2>Company</h2>
            <ul>
              <li><TLink href="/about/">About us</TLink></li>
              <li><TLink href="/#process">How we work</TLink></li>
              <li><TLink href="/careers/">Careers</TLink></li>
              <li><TLink href="/contact/">Contact</TLink></li>
            </ul>
          </div>
          <div>
            <h2>Legal</h2>
            <ul>{legal.map(l => <li key={l.id}><TLink href={`/legal/#${l.id}`}>{l.title}</TLink></li>)}</ul>
          </div>
        </div>
        <div className="wordmark" aria-hidden="true">
          {'DATAROCK'.split('').map((c, i) => <span key={i}>{c}</span>)}
        </div>
        <div className="ftr-base">
          <p>© {new Date().getFullYear()} {site.legalName}</p>
          <ul className="social" aria-label="DataRock on social media">
            {site.social.map(s => <li key={s.label}><a href={s.href} target="_blank" rel="noopener">{s.label}</a></li>)}
          </ul>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
