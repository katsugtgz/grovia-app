'use client';

import React, { useRef, useEffect, useState } from 'react';
import { loadGsap } from '@/lib/gsap-loader';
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

    if (hasSelection) {
      wrap.hidden = false;
      el.hidden = false;
      if (isReducedMotion()) {
        el.style.removeProperty('transform');
        el.style.removeProperty('opacity');
        return;
      }
      void loadGsap().then((gsap) => {
        gsap.killTweensOf(el);
        gsap.fromTo(
          el,
          { y: 6, opacity: 0 },
          { y: 0, opacity: 1, duration: $(0.25), ease: 'power3.out', clearProps: 'transform,opacity' }
        );
      });
    } else if (!el.hidden) {
      if (isReducedMotion()) {
        el.hidden = true;
        wrap.hidden = true;
        el.style.removeProperty('transform');
        el.style.removeProperty('opacity');
        return;
      }
      void loadGsap().then((gsap) => {
        gsap.killTweensOf(el);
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
      });
    } else {
      wrap.hidden = true;
    }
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
          <span className="action-tray__sep" aria-hidden="true" />
          <button
            type="button"
            className="action-tray__btn action-tray__btn--warn"
            onClick={onArchive}
          >
            <svg
              className="ico"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="4" width="18" height="4" rx="1.2" />
              <path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8" />
              <path d="M10 13h4" />
            </svg>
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
