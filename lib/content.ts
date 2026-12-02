import type { IconName } from '@/components/Icon';

/*
 * All site copy lives here so it can later move into a CMS (Sanity/Payload)
 * without touching components. Items marked TODO need real content before launch.
 */

export type Service = {
  id: string;
  anchor: string;
  name: string;
  short: string;
  description: string;
  includes: string[];
  layer: number; // 0 = top of the stack
  badge: string;
  color: string; // CSS colour token
  hex: string;
  icon: IconName;
  linkLabel: string;
  cta: string;
};

export const services: Service[] = [
  {
    id: 'mobile', anchor: 'svc-mobile', name: 'Mobile apps', short: 'iOS and Android, built to stay maintained',
    description: 'iOS and Android apps designed around how your users actually work, and built to stay maintained after release.',
    includes: ['iOS and Android', 'UI/UX design and prototyping', 'Maintenance after release'],
    layer: 0, badge: 'Top layer', color: 'var(--l1)', hex: '#E12A56', icon: 'phone', linkLabel: 'Mobile app development', cta: 'Discuss your app'
  },
  {
    id: 'web', anchor: 'svc-web', name: 'Web applications', short: 'Portals, dashboards and platforms',
    description: 'Customer portals, dashboards and web platforms that are fast, secure and work well on every screen size.',
    includes: ['Customer portals', 'Dashboards', 'Web platforms'],
    layer: 1, badge: 'Second layer', color: 'var(--l2)', hex: '#FCB041', icon: 'web', linkLabel: 'Web application development', cta: 'Discuss your platform'
  },
  {
    id: 'enterprise', anchor: 'svc-enterprise', name: 'Enterprise software', short: 'Custom systems that connect your teams',
    description: 'Custom systems that connect the way your teams work, from operations and approvals to reporting and integrations.',
    includes: ['Operations and approvals', 'Reporting', 'Integrations'],
    layer: 2, badge: 'Third layer', color: 'var(--l3)', hex: '#1DAC92', icon: 'enterprise', linkLabel: 'Enterprise software development', cta: 'Discuss your system'
  },
  {
    id: 'cloud', anchor: 'svc-cloud', name: 'Cloud solutions', short: 'Architecture, deployment and hosting',
    description: 'Cloud-ready architecture, deployment and hosting that scales as your business grows.',
    includes: ['Cloud-ready architecture', 'Deployment', 'Hosting that scales'],
    layer: 3, badge: 'Foundation', color: 'var(--l4)', hex: '#6E6E78', icon: 'cloud', linkLabel: 'Cloud solutions', cta: 'Discuss your infrastructure'
  }
];

export const starts: { title: string; short: string; text: string; points: string[]; link: string; icon: IconName; color: string }[] = [
  { title: 'Launching something new', short: 'From idea to app-store release',  text: 'Turn an idea into a working product, from first prototype to app-store release.',
    points: ['Discovery to shape the first version', 'A clickable prototype you can test', 'Built in short cycles you can follow'], link: 'Plan a new product', icon: 'launch', color: 'var(--l1)' },
  { title: 'Replacing an old system', short: 'Off spreadsheets and legacy software',  text: 'Move off spreadsheets and ageing software without stopping the business while you do it.',
    points: ['A review of what you have today', 'A phased plan, not a risky big switch', 'Your data moved safely across'], link: 'Modernise a system', icon: 'modern', color: 'var(--l2)' },
  { title: 'Scaling what already works', short: 'More capacity for what people rely on',  text: 'Add features, capacity and cloud infrastructure to a product people already rely on.',
    points: ['Performance and security review', 'Cloud architecture that grows with you', 'Ongoing maintenance and support'], link: 'Scale a product', icon: 'scale', color: 'var(--l3)' }
];

export const stats = [
  { value: 4, label: 'Service layers under one roof' },
  { value: 2, label: 'Products we build and run ourselves' },
  { value: 6, label: 'Stages in every project' },
  { value: 1, label: 'Team, from discovery to support' }
];

export const products = [
  // TODO: add store links, user numbers and real screenshots
  { id: 'guru-kudumbam', name: 'Guru Kudumbam', kind: 'Community app', text: 'A community app designed, built and maintained by our team.', hex: '#C9961A', screen: 'gk' as const },
  { id: 'wheel-notes', name: 'Wheel Notes', kind: 'Mobile app for drivers', text: 'A mobile app for drivers, designed, built and maintained by our team.', hex: '#4A4AD6', screen: 'wn' as const }
];

export const processSteps = [
  { title: 'Discovery & requirements', text: 'We learn your goals, users and constraints.' },
  { title: 'UI/UX design & prototyping', text: 'You see and test the experience before it’s built.' },
  { title: 'Development', text: 'We build in short cycles with regular updates.' },
  { title: 'Quality assurance', text: 'Every release is tested for function, security and performance.' },
  { title: 'Deployment', text: 'We launch to your chosen environment with care.' },
  { title: 'Maintenance', text: 'Ongoing support keeps your software healthy and evolving.' }
];

export const capabilities = ['Enterprise software', 'Web applications', 'Mobile apps', 'Cloud solutions', 'UI/UX design', 'Quality assurance', 'Deployment', 'Maintenance'];

export const careersWhy: { title: string; text: string; icon: IconName; color: string }[] = [
  { title: 'Real products, end to end', text: 'Work across client systems and our own apps, from discovery through to maintenance.', icon: 'launch', color: 'var(--l1)' },
  { title: 'One team, every layer', text: 'Mobile, web, enterprise and cloud work happens side by side, so you see the whole stack.', icon: 'enterprise', color: 'var(--l2)' },
  { title: 'Based in Kochi', text: 'Join our engineering studio in Palarivattom, Ernakulam.', icon: 'pin', color: 'var(--l3)' }
];

export const legal = [
  { id: 'privacy', title: 'Privacy policy' },
  { id: 'terms', title: 'Terms & conditions' },
  { id: 'cookies', title: 'Cookie policy' },
  { id: 'refunds', title: 'Refund policy' }
];
