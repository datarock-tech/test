import type { CSSProperties, ReactNode } from 'react';
import { Icon } from './Icon';
import { Split, Words, Chars, Kicker, LogoBars } from './Split';
import { IsoArt } from './IsoArt';
import { Button, LinkArrow } from './Button';
import { TLink } from './transition';
import HeroStack from './HeroStack';
import ContactForm from './ContactForm';
import StartsTabs from './StartsTabs';
import ShowcaseNav from './ShowcaseNav';
import { services, stats, products, processSteps, capabilities, careersWhy, legal } from '@/lib/content';
import { LEGAL_HTML } from '@/lib/legalDrafts';
import { site } from '@/lib/site';

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

function HeroBg({ blobs = 2 }: { blobs?: number }) {
  return (
    <div className="hero-bg" aria-hidden="true">
      <div className="aurora" />
      <div className="grid-bg" />
      <div className="grid-hot" />
      <div className="blob blob-1" />
      {blobs > 1 && <div className="blob blob-2" />}
      <div className="grain" />
    </div>
  );
}

/* ---------- Home ---------- */

export function Hero() {
  const strip = [...capabilities, ...capabilities];
  return (
    <section className="hero" aria-labelledby="home-title">
      <HeroBg />
      <div className="wrap hero-in">
        <div>
          <h1 id="home-title" aria-label="Software built to run for years, not just to launch.">
            <Chars text="Software built to run for years, not just to launch." lines={['Software built', 'to run for years,', 'not just to launch.']} hl="for years," />
          </h1>
          <p className="lead" data-hero="">DataRock designs, builds and maintains enterprise systems, web apps and mobile apps for growing businesses. We run two products of our own, so we know what keeps software healthy long after <span style={{ whiteSpace: 'nowrap' }}>go-live</span>.</p>
          <div className="hero-ctas on-ink" data-hero="">
            <Button href="/contact/" className="btn-lg btn-glow">Start a project</Button>
            <Button href="/services/" variant="ghost" className="btn-lg">Explore services</Button>
          </div>
          <p className="hero-note" data-hero=""><Icon name="pin" />{site.tagline}, from Kochi, Kerala</p>
        </div>
        <HeroStack />
      </div>
      <div className="scroll-cue" aria-hidden="true"><span />Scroll to explore</div>
      <div className="cap-strip" aria-hidden="true">
        <div className="cap-track">{strip.map((c, i) => <span key={i}>{c}<Icon name="spark" /></span>)}</div>
      </div>
    </section>
  );
}

export function Statement() {
  return (
    <section className="statement" aria-label="Our approach">
      <div className="st-pin"><div className="st-sticky"><div className="wrap st-grid">
        <div>
          <Kicker>Our approach</Kicker>
          <p className="st-text"><Words text="We design, build and maintain software for growing businesses. And because we run products of our own, we build every system as if we’ll be the ones supporting it for years." /></p>
        </div>
        <div className="st-art" aria-hidden="true"><div className="st-glow" /><LogoBars className="st-logo" /><div className="st-ground" /></div>
      </div></div></div>
    </section>
  );
}

export function Starts() {
  return (
    <section className="sec surface" id="starts" aria-labelledby="starts-title">
      <div className="wrap">
        <div className="head">
          <Kicker>Starting points</Kicker>
          <h2 className="h2" id="starts-title" data-split=""><Split text="Wherever you’re starting from" /></h2>
          <p className="lead" data-fade="">Bring us an idea, a system that’s showing its age, or a product that’s outgrowing its first version.</p>
        </div>
        <StartsTabs />
      </div>
    </section>
  );
}

export function Stats() {
  return (
    <section className="sec" aria-label="DataRock at a glance">
      <div className="wrap">
        <div className="stats" data-stagger="">
          {stats.map(s => (
            <div className="stat" key={s.label}>
              <p className="num" data-count={s.value}>{s.value}</p>
              <p className="stat-l">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Showcase() {
  return (
    <section className="hs" aria-labelledby="hs-title">
      <div className="hs-pin">
        <div className="wrap hs-top">
          <div>
            <Kicker>Services</Kicker>
            <h2 className="h2" id="hs-title" data-split=""><Split text="What we build" /></h2>
            <p className="lead" data-fade="">Four layers, delivered by one team, so nothing gets lost between the app your users see and the infrastructure underneath it.</p>
          </div>
          <div className="hs-side"><ShowcaseNav /><div className="hs-bar" aria-hidden="true"><i /></div></div>
        </div>
        <div className="hs-viewport">
          <div className="hs-track">
            {services.map(s => (
              <article className="hs-panel" key={s.id} style={v({ '--c': s.hex })}>
                <div className="hs-panel-top">
                  <span className="hs-badge"><i />{s.badge}</span>
                  <span className="gicon"><Icon name={s.icon} draw /></span>
                </div>
                <h3>{s.name}</h3>
                <p>{s.description}</p>
                <ul className="ticks">{s.includes.map(x => <li key={x}><Icon name="check" />{x}</li>)}</ul>
                <LinkArrow href={`/services/#${s.anchor}`}>{s.linkLabel}</LinkArrow>
                <IsoArt className="hs-deco" highlight={s.layer} />
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Each app's launch screen, on its own brand colours. */
function LaunchScreen({ kind }: { kind: 'gk' | 'wn' }) {
  return kind === 'gk' ? (
    <div className="screen screen-gk">
      <div className="splash">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="gk-word" src="/products/guru-kudumbam-wordmark.png" alt="" width={315} height={34} decoding="async" />
        <span className="dots"><i /><i /><i /></span>
      </div>
    </div>
  ) : (
    <div className="screen screen-wn"><div className="splash splash-wn"><span className="dots"><i /><i /><i /></span></div></div>
  );
}

export function Products({ anchors = false }: { anchors?: boolean }) {
  return (
    <section className="sec" aria-label="Our products">
      <div className="wrap">
        <div className="head">
          <Kicker>Products</Kicker>
          <h2 className="h2" data-split=""><Split text="We run our own products, too" /></h2>
          <p className="lead" data-fade="">Building and maintaining our own apps keeps us honest about what software needs after launch: updates, support, and users who notice when something breaks.</p>
        </div>
        {products.map(p => (
          <div className={`prod prod-${p.screen}`} key={p.id} id={anchors ? p.id : undefined} style={v({ '--c': p.hex })}>
            <div data-stagger="">
              <p className="prod-kind">{p.kind}</p>
              <h3 className="prod-h" data-chars="" aria-label={p.name}><Chars text={p.name} /></h3>
              <p className="prod-p">{p.text}</p>
              <div className="prod-ctas"><Button href={`/contact/?product=${p.id}`}>Request a demo</Button></div>
            </div>
            <div className="prod-media" aria-hidden="true" data-tilt="">
              <div className="rings"><i /><i /></div>
              <div data-speed=".4">
                <div className="phone"><span className="notch" /><LaunchScreen kind={p.screen} /></div>
              </div>
              <div className="fcard f1" data-speed="1.1"><i><Icon name={p.screen === 'gk' ? 'team' : 'route'} /></i><span><b /><b /></span></div>
              <div className="fcard f2" data-speed="-.7"><i><Icon name="check" /></i><span><b /><b /></span></div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Process({ id }: { id?: string }) {
  return (
    <section className="sec dark" id={id} aria-label="How a project runs">
      <div className="wrap proc">
        <div className="proc-head">
          <Kicker>Process</Kicker>
          <h2 className="h2" data-split=""><Split text="How a project runs" /></h2>
          <p className="lead" data-fade="">Every project moves through the same six stages, layer by layer, so you always know where things stand.</p>
          <p className="proc-now" aria-hidden="true"><span className="pn-n">01</span><span className="pn-t">{processSteps[0].title}</span></p>
          <div data-fade="" style={{ marginTop: 28 }}><Button href="/contact/" variant="ghost">Start a project</Button></div>
        </div>
        <div className="proc-list">
          <span className="proc-rail" aria-hidden="true"><span className="proc-fill" /></span>
          <ol>
            {processSteps.map((s, i) => (
              <li className="proc-step" key={s.title}>
                <span className="proc-n" aria-hidden="true">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Why() {
  return (
    <section className="sec" aria-label="Why teams choose DataRock">
      <div className="wrap">
        <div className="head">
          <Kicker>Why DataRock</Kicker>
          <h2 className="h2" data-split=""><Split text="Why teams choose DataRock" /></h2>
          <p className="lead" data-fade="">What you can expect from the first conversation to long after launch.</p>
        </div>
        <div className="bento" data-cards="">
          <div className="gcard b-wide" data-tilt="" style={v({ '--c': 'var(--l1)' })}>
            <div className="viz" aria-hidden="true"><div className="avatars"><i /><i /><i /><i /><i>+</i></div></div>
            <h3>Experienced engineering team</h3>
            <p>Skilled professionals delivering high-quality solutions, from discovery to support.</p>
          </div>
          <div className="gcard" data-tilt="" style={v({ '--c': 'var(--l2)' })}>
            <div className="viz" aria-hidden="true"><div className="shield"><i /><i /><i /><Icon name="shield" /></div></div>
            <h3>Secure, scalable architecture</h3>
            <p>Built for performance, security and growth.</p>
          </div>
          <div className="gcard" data-tilt="" style={v({ '--c': 'var(--l3)' })}>
            <div className="viz" aria-hidden="true"><div className="sprint"><i /><i /><i /></div></div>
            <h3>Agile and transparent</h3>
            <p>Regular updates and clear communication at every stage.</p>
          </div>
          <div className="gcard b-wide" data-tilt="" style={v({ '--c': 'var(--l1)' })}>
            <div className="viz" aria-hidden="true">
              <svg className="uptime" viewBox="0 0 400 118" preserveAspectRatio="none">
                <path className="area" d="M0 90 C 40 80, 60 40, 100 50 S 160 90, 200 60 S 260 20, 300 34 S 360 70, 400 30 V118 H0z" />
                <path className="line" d="M0 90 C 40 80, 60 40, 100 50 S 160 90, 200 60 S 260 20, 300 34 S 360 70, 400 30" />
              </svg>
            </div>
            <h3>Long-term partnership</h3>
            <p>Ongoing support that continues well beyond delivery.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Early() {
  // Replace with real client logos and a case study once the first client agrees to be named.
  return (
    <section className="sec surface" aria-labelledby="proof-title">
      <div className="wrap early">
        <div className="early-intro">
          <Kicker>Working with us</Kicker>
          <h2 className="h2" id="proof-title" data-split=""><Split text="Be one of our first clients" /></h2>
          <p className="lead" data-fade="">We’re a new studio, and we’d rather show you what we’ve built than borrow logos. Guru Kudumbam and Wheel Notes are live and maintained by the same team that will build your software.</p>
          <p className="early-offer" data-fade="">Our first client projects get the founders on every call and founding-client terms.</p>
          <div className="early-ctas" data-fade="">
            <Button href="/contact/">Start a project</Button>
            <Button href="/products/" variant="ghost">See our products</Button>
          </div>
        </div>
        <ul className="promise" aria-label="What we commit to" data-fade="">
          <li><h3>You own everything we build</h3><p>The code, designs and accounts are yours from day one, with no lock-in.</p></li>
          <li><h3>Working software every week</h3><p>A short demo each week, so you see progress instead of status reports.</p></li>
          <li><h3>A fixed quote before we start</h3><p>We agree on scope and price up front, and talk to you before anything changes.</p></li>
          <li><h3>Support after launch is in the plan</h3><p>Updates, fixes and monitoring are scoped from the first conversation, the way we run our own apps.</p></li>
        </ul>
      </div>
    </section>
  );
}

export function Cta() {
  return (
    <section className="sec cta" aria-label="Start a project">
      <div className="mesh" aria-hidden="true" />
      <LogoBars className="cta-bars" />
      <div className="wrap on-ink">
        <h2 className="h2" data-chars="" aria-label="Tell us what you’re building"><Chars text="Tell us what you’re building" /></h2>
        <p className="lead" data-fade="">Whether it’s a new product, a system to modernise or a long-term technology partner, your enquiry goes straight to our team.</p>
        <div className="cta-btns" data-fade="">
          <Button href="/contact/" className="btn-lg btn-glow">Start a project</Button>
          <Button href={`mailto:${site.email}`} variant="ghost" icon="mail" className="btn-lg">Email us</Button>
        </div>
      </div>
    </section>
  );
}

/* ---------- Inner pages ---------- */

export function PageHero({ id, title, lead, art = null, showArt = true }: { id: string; title: string; lead: ReactNode; art?: number | null; showArt?: boolean }) {
  return (
    <section className="phero" aria-labelledby={id}>
      <HeroBg blobs={1} />
      <div className="wrap phero-in">
        <div>
          <h1 id={id} aria-label={title}><Chars text={title} /></h1>
          <p className="lead" data-hero="">{lead}</p>
        </div>
        {showArt && <IsoArt className="phero-art float" highlight={art} />}
      </div>
    </section>
  );
}

export function ServiceDetails() {
  return (
    <section className="sec" aria-label="Service details">
      <div className="wrap">
        {services.map(s => (
          <article className="sd" id={s.anchor} key={s.id} style={v({ '--c': s.color })}>
            <div className="sd-art" data-fade=""><IsoArt className="float" highlight={s.layer} /></div>
            <div data-stagger="">
              <span className="sd-badge"><i />{s.badge}</span>
              <h2>{s.name}</h2>
              <p className="sd-p">{s.description}</p>
              <ul className="ticks">{s.includes.map(x => <li key={x}><Icon name="check" />{x}</li>)}</ul>
              <Button href="/contact/">{s.cta}</Button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Story() {
  // TODO: review this story copy with the founders
  return (
    <section className="sec" aria-labelledby="story-title">
      <div className="wrap story">
        <div><Kicker>Our story</Kicker><h2 className="h2" id="story-title" data-split=""><Split text="A software partner built for the long run" /></h2></div>
        <div className="story-copy" data-stagger="">
          <p>DataRock Technologies LLP is an engineering studio in Kochi, Kerala. We design, build and maintain enterprise software, web applications, mobile apps and cloud solutions for growing businesses.</p>
          <p>We also build and run products of our own, Guru Kudumbam and Wheel Notes. That experience shapes how we work with clients: we plan for updates, support and growth from the first conversation, not after launch.</p>
        </div>
      </div>
    </section>
  );
}

export function Office() {
  return (
    <section className="sec dark" aria-labelledby="office-title">
      <div className="wrap">
        <div className="head"><Kicker>Studio</Kicker><h2 className="h2" id="office-title" data-split=""><Split text="Visit our studio" /></h2></div>
        <div className="office" data-cards="">
          <div className="office-map" aria-hidden="true"><span className="pin-dot" /></div>
          <div className="office-info">
            <h3>Palarivattom, Ernakulam</h3>
            <p>{site.address.full}</p>
            <p><a className="link-arrow" href={site.phoneHref}>{site.phone}</a></p>
            <div className="on-ink"><Button href={site.mapsUrl} variant="ghost" external>Get directions</Button></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CareersWhy() {
  return (
    <section className="sec" aria-labelledby="why-join">
      <div className="wrap">
        <div className="head"><Kicker>Careers</Kicker><h2 className="h2" id="why-join" data-split=""><Split text="Why build with us" /></h2></div>
        <div className="cards-3" data-cards="">
          {careersWhy.map(c => (
            <div className="gcard" key={c.title} data-tilt="" style={v({ '--c': c.color })}>
              <span className="gicon"><Icon name={c.icon} draw /></span>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Apply() {
  const mail = `mailto:${site.careersEmail}?subject=Job%20application`;
  return (
    <section className="sec surface" aria-labelledby="apply-title">
      <div className="wrap apply">
        <div>
          <Kicker>Join us</Kicker>
          <h2 className="h2" id="apply-title" data-split=""><Split text="How to apply" /></h2>
          <ol className="msteps" data-stagger="">
            <li><span><strong>Email your CV</strong><span>Send it to {site.careersEmail}.</span></span></li>
            <li><span><strong>Tell us what you’re looking for</strong><span>Add a short note about the role you’re interested in.</span></span></li>
            <li><span><strong>Hear back from our team</strong><span>We’ll get in touch if there’s a fit.</span></span></li>
          </ol>
        </div>
        {/* TODO: list open roles here when available */}
        <div className="roles-ph" data-fade="">
          <h3>Open roles</h3>
          <p>Placeholder: current openings will be listed here. Until then, we welcome applications for any role.</p>
          <Button href={mail}>Email your CV</Button>
        </div>
      </div>
    </section>
  );
}

export function ContactSection() {
  return (
    <section className="sec" aria-label="Contact details and enquiry form">
      <div className="wrap contact-grid">
        <div className="dcards" data-stagger="">
          <div className="dcard"><span className="mi"><Icon name="pin" /></span><span><small>Office</small><strong>{site.address.full}</strong></span></div>
          <a className="dcard" href={site.phoneHref}><span className="mi"><Icon name="call" /></span><span><small>Phone</small><strong>{site.phone}</strong></span></a>
          <a className="dcard" href={`mailto:${site.email}`}><span className="mi"><Icon name="mail" /></span><span><small>General enquiries</small><strong>{site.email}</strong></span></a>
          <a className="dcard" href={`mailto:${site.careersEmail}`}><span className="mi"><Icon name="brief" /></span><span><small>Careers</small><strong>{site.careersEmail}</strong></span></a>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}

export function Legal() {
  return (
    <section className="sec" aria-label="Policies">
      <div className="wrap legal-layout">
        <nav className="legal-toc" aria-label="Policies on this page">
          <p>On this page</p>
          <ul>{legal.map(l => <li key={l.id}><TLink href={`/legal/#${l.id}`}>{l.title}</TLink></li>)}</ul>
          <p className="legal-toc-q">Questions? Email <a href={`mailto:${site.email}`}>{site.email}</a></p>
        </nav>
        {/* Static policy text from lib/legalDrafts.ts (authored in this repository, no visitor input) */}
        <div className="legal" data-stagger="" dangerouslySetInnerHTML={{ __html: LEGAL_HTML }} />
      </div>
    </section>
  );
}
