'use client';

import React, { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { $, isReducedMotion } from '@/lib/motion';
import { Icon } from '@/components/ui/Icon';

export interface PeopleActionTrayProps {
  selectedCount: number;
  onExport: () => void;
  onMessage: () => void;
  onArchive: () => void;
  onClear: () => void;
}

export function PeopleActionTray({
  selectedCount,
  onExport,
  onMessage,
  onArchive,
  onClear,
}: PeopleActionTrayProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);
  const hasSelection = selectedCount > 0;
  // Keep JSX `hidden` locked to the initial selection state so React does not
  // hide the DOM nodes before the GSAP exit tween runs in useEffect.
  const [initialHidden] = useState(!hasSelection);
  const prevHasSelectionRef = useRef(hasSelection);

  useEffect(() => {
    const wrap = wrapRef.current;
    const el = trayRef.current;
    if (!wrap || !el) return;

    if (prevHasSelectionRef.current === hasSelection) {
      return;
    }
    prevHasSelectionRef.current = hasSelection;

    gsap.killTweensOf(el);

    if (hasSelection) {
      wrap.hidden = false;
      el.hidden = false;
      if (isReducedMotion()) {
        gsap.set(el, { clearProps: 'all' });
        return;
      }
      gsap.fromTo(
        el,
        { y: 6, opacity: 0 },
        { y: 0, opacity: 1, duration: $(0.25), ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    } else if (!el.hidden) {
      if (isReducedMotion()) {
        el.hidden = true;
        wrap.hidden = true;
        gsap.set(el, { clearProps: 'all' });
        return;
      }
      gsap.to(el, {
        y: 4,
        opacity: 0,
        duration: $(0.18),
        ease: 'power2.in',
        onComplete: () => {
          el.hidden = true;
          wrap.hidden = true;
          gsap.set(el, { clearProps: 'all' });
        },
      });
    } else {
      wrap.hidden = true;
    }

    return () => {
      gsap.killTweensOf(el);
    };
  }, [hasSelection]);

  return (
    <div ref={wrapRef} className="action-tray-wrap" hidden={initialHidden}>
      <div
        ref={trayRef}
        className="action-tray"
        role="toolbar"
        aria-label="Bulk actions"
        hidden={initialHidden}
      >
        <span className="action-tray__count">
          {selectedCount} selected
        </span>
        <div className="action-tray__actions">
          <button
            type="button"
            className="action-tray__btn"
            onClick={onExport}
          >
            <Icon name="download" className="ico" aria-hidden="true" />
            Export
          </button>
          <button
            type="button"
            className="action-tray__btn"
            onClick={onMessage}
          >
            <Icon name="mail" className="ico" aria-hidden="true" />
            Message
          </button>
          <button
            type="button"
            className="action-tray__btn"
            onClick={onArchive}
          >
            <Icon name="x" className="ico" aria-hidden="true" />
            Archive
          </button>
        </div>
        <button
          type="button"
          className="action-tray__btn action-tray__btn--clear"
          onClick={onClear}
          aria-label="Clear selection"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
