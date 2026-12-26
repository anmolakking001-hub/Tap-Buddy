'use client';

import { useState } from 'react';

/** Keeps the pressed (inset) look in sync with the finger, including iOS where :active is unreliable. */
export function usePress() {
  const [pressed, setPressed] = useState(false);
  const release = () => setPressed(false);
  return {
    pressed,
    handlers: {
      onPointerDown: () => setPressed(true),
      onPointerUp: release,
      onPointerCancel: release,
      onPointerLeave: release,
    },
  };
}
