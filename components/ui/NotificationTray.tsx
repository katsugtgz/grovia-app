'use client';

import React, { useEffect, useRef } from 'react';
import { loadGsap } from '@/lib/gsap-loader';
import { $ } from '@/lib/motion';
import type { Person } from '@/lib/types';
import { DEFAULT_AVATAR_COLOR } from '@/lib/data';
import { Icon } from './Icon';
import { no } from '@/lib/template-core';

export interface NotificationTrayProps {
  isOpen: boolean;
  onClose: () => void;
  onMarkAllRead?: () => void;
  unreadCount?: number;
  people?: Person[];
}

const NOTIFICATION_ITEMS = [
  {
    personId: '1',
    fallbackId: 'notif-1',
    fallbackName: 'Team member',
    action: 'accepted the offer',
    time: 'Today, 09:15',
  },
  {
    personId: '2',
    fallbackId: 'notif-2',
    fallbackName: 'Team member',
    action: 'booked Friday off',
    time: '1h ago',
  },
  {
    personId: '3',
    fallbackId: 'notif-3',
    fallbackName: 'Team member',
    action: 'finished access setup',
    time: '3h ago',
  },
] as const;

const EMPTY_PEOPLE: Person[] = [];

export function NotificationTray({
  isOpen,
  onClose,
  onMarkAllRead,
  unreadCount = 0,
  people = EMPTY_PEOPLE,
}: NotificationTrayProps) {
  const trayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tray = trayRef.current;
    if (!tray) return;

    if (isOpen) {
      tray.hidden = false;
      const items = tray.querySelectorAll('.tray__list li');
      void loadGsap().then((gsap) => {
        gsap.fromTo(
          tray,
          { opacity: 0, y: -10, scale: 0.94 },
          { opacity: 1, y: 0, scale: 1, duration: $(0.45), ease: 'back.out(1.6)' }
        );
        if (items.length) {
          gsap.fromTo(
            items,
            { opacity: 0, x: 14 },
            {
              opacity: 1,
              x: 0,
              duration: $(0.4),
              stagger: $(0.06),
              delay: $(0.1),
              ease: 'power3.out',
              clearProps: 'all',
            }
          );
        }
      });
    } else {
      if (!tray.hidden) {
        void loadGsap().then((gsap) => {
          gsap.to(tray, {
            opacity: 0,
            y: -6,
            scale: 0.97,
            duration: $(0.2),
            ease: 'power2.in',
            onComplete: () => {
              tray.hidden = true;
              gsap.set(tray, { clearProps: 'all' });
            },
          });
        });
      }
    }
  }, [isOpen]);

  // Click outside and escape handling
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    const handleClickOutside = (e: MouseEvent) => {
      const bell = document.getElementById('bell');
      if (
        trayRef.current &&
        !trayRef.current.contains(e.target as Node) &&
        (!bell || !bell.contains(e.target as Node))
      ) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isOpen, onClose]);

  return (
    <div
      ref={trayRef}
      className="tray"
      id="tray"
      role="region"
      aria-label="Notifications"
      hidden={!isOpen}
    >
      <span className="tray__caret" aria-hidden="true" />
      <header className="tray__head">
        <div className="tray__title-group">
          <h2>Notifications</h2>
          {unreadCount > 0 && (
            <span className="tray__count">{unreadCount} new</span>
          )}
        </div>
        <div className="tray__head-actions">
          {unreadCount > 0 && onMarkAllRead && (
            <button
              type="button"
              className="tray__mark-read"
              onClick={onMarkAllRead}
            >
              Mark all read
            </button>
          )}
          <button
            className="icon-btn icon-btn--ghost"
            type="button"
            id="tray-close"
            aria-label="Close notifications"
            onClick={onClose}
          >
            <Icon name="x" className="ico" aria-hidden="true" />
          </button>
        </div>
      </header>

      <ul className="tray__list">
        {NOTIFICATION_ITEMS.map(({ personId, fallbackId, fallbackName, action, time }, idx) => {
          const person = people.find((p) => p.id === personId);
          const itemKey = person?.id ?? fallbackId;
          const av = person?.av ?? DEFAULT_AVATAR_COLOR;
          const name = person?.name ?? fallbackName;
          const isUnread = idx < unreadCount;

          return (
            <li key={itemKey} className={isUnread ? 'is-unread' : undefined}>
              <span
                className="avatar"
                style={{ '--av': av } as React.CSSProperties}
                aria-hidden="true"
                dangerouslySetInnerHTML={isOpen ? { __html: no(person?.look, av) } : undefined}
              />
              <p className="tray__msg">
                <span className="tray__line">
                  <b>{name}</b> {action}
                </span>
                <small>{time}</small>
              </p>
              {isUnread && <span className="tray__dot" role="img" aria-label="Unread" />}
            </li>
          );
        })}
      </ul>
      <div className="tray__foot">
        <span>Recent workspace activity</span>
        <span className="tray__foot-time">Updated 2:42 pm</span>
      </div>
    </div>
  );
}
