import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import { TLink } from './transition';

type Props = {
  href: string;
  children: ReactNode;
  variant?: 'primary' | 'ghost';
  size?: 'sm';
  icon?: IconName;
  magnetic?: boolean;
  className?: string;
  external?: boolean;
};

export function Button({ href, children, variant = 'primary', size, icon = 'arrow', magnetic = true, className = '', external }: Props) {
  const cls = ['btn', `btn-${variant}`, size ? `btn-${size}` : '', className].filter(Boolean).join(' ');
  const inner = (
    <>
      <span className="btn-t">{children}</span>
      <span className="btn-i"><Icon name={icon} /><Icon name={icon} /></span>
    </>
  );
  const mag = magnetic ? { 'data-magnetic': '' } : {};
  if (href.startsWith('/')) return <TLink href={href} className={cls} {...mag}>{inner}</TLink>;
  return (
    <a href={href} className={cls} {...mag} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>
      {inner}
    </a>
  );
}

export function LinkArrow({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  const cls = `link-arrow ${className}`.trim();
  const inner = <>{children}<Icon name="arrow" /></>;
  return href.startsWith('/') ? <TLink href={href} className={cls}>{inner}</TLink> : <a href={href} className={cls}>{inner}</a>;
}
