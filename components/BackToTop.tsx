'use client';

import { Icon } from './Icon';
import { scrollToY } from '@/lib/scroll';

export default function BackToTop() {
  return (
    <button className="totop" type="button" onClick={() => scrollToY(0)}>
      Back to top<Icon name="arrow" />
    </button>
  );
}
