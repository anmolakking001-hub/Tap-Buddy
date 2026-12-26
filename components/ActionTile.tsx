'use client';

import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { ComponentType, CSSProperties, MouseEvent, ReactNode } from 'react';
import { usePress } from './usePress';
import { useRedirect } from './useRedirect';
import { haptic, track } from '@/lib/client-events';
import type { EventType } from '@/lib/types';

interface Props {
  slug: string;
  event: EventType;
  label: string;
  icon: ComponentType<{ className?: string }>;
  href: string | null;
  onActivate?: () => void;
  tint: string;
  hint: string;
}

export default function ActionTile({ slug, event, label, icon: Icon, href, onActivate, tint, hint }: Props) {
  const { pressed, handlers } = usePress();
  const { going, go } = useRedirect();
  const tile = 'neu-press tile flex aspect-[1.08] flex-col items-center justify-center gap-1 rounded-3xl text-sm font-bold';
  const style = { '--tint': tint } as CSSProperties;
  const face = (icon: ReactNode) => (
    <>
      <span className="well mb-2">{icon}</span>
      {label}
      <span className="text-muted text-[11px] font-medium">{hint}</span>
    </>
  );

  if (!href) {
    return (
      <span className={`${tile} opacity-40`} style={style} aria-disabled="true">
        {face(<Icon className="size-6" />)}
      </span>
    );
  }

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (going) return; // ignore double taps
    haptic();
    track(slug, event);
    onActivate?.();
    go(href);
  };

  return (
    <motion.a
      href={href}
      onClick={onClick}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      data-pressed={pressed || going !== null}
      className={`${tile} relative overflow-hidden`}
      style={style}
      aria-label={label}
      {...handlers}
    >
      {going && <span className="ripple" aria-hidden />}
      {face(going ? <Check className="size-6" /> : <Icon className="size-6" />)}
    </motion.a>
  );
}
