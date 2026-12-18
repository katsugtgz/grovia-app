'use client';

import React, { useRef, useEffect, useState } from 'react';
import { loadGsap } from '@/lib/gsap-loader';
import { $, isReducedMotion } from '@/lib/motion';
import { Icon } from '@/components/ui/Icon';
import { triggerToast } from '@/lib/toast';
import { no } from '@/lib/template-core';
import { DEFAULT_AVATAR_COLOR } from '@/lib/data';
import type { Person } from '@/lib/types';

export interface CalendarCardProps {
  people?: Person[];
}

export interface CalendarEvent {
  id: string;
  day: number;
  span: number;
  slot: number;
  len: number;
  title: string;
  sub: string;
  tone: string;
  who: string[];
}

export interface CalendarWeek {
  title: string;
  days: number[];
  today?: number;
  now?: number;
  events: CalendarEvent[];
}

const WEEKS: CalendarWeek[] = [
  {
    title: 'Sep 21 – 26',
    days: [21, 22, 23, 24, 25, 26],
    events: [
      {
        id: 'w0-e0',
        day: 1,
        span: 1,
        slot: 2,
        len: 2,
        title: 'Design crit',
        sub: 'Pricing page v3',
        tone: 'dark',
        who: ['0', '5'],
      },
      {
        id: 'w0-e1',
        day: 3,
        span: 2,
        slot: 5,
        len: 2,
        title: 'Payroll close',
        sub: 'September run',
        tone: 'honey',
        who: ['4'],
      },
    ],
  },
  {
    title: 'Sep 28 – Oct 3',
    days: [28, 29, 30, 1, 2, 3],
    today: 1,
    now: 3.4,
    events: [
      {
        id: 'w1-e0a',
        day: 0,
        span: 1,
        slot: 0,
        len: 2,
        title: 'Payroll prep',
        sub: 'Sep cycle',
        tone: '',
        who: ['4'],
      },
      {
        id: 'w1-e0',
        day: 1,
        span: 1,
        slot: 2,
        len: 2,
        title: 'Weekly team sync',
        sub: 'Sprint review',
        tone: 'dark',
        who: ['4', '2', '6'],
      },
      {
        id: 'w1-e1',
        day: 2,
        span: 1,
        slot: 4,
        len: 2,
        title: 'Onboarding',
        sub: 'Day-1 cohort',
        tone: '',
        who: ['1', '3'],
      },
      {
        id: 'w1-e1b',
        day: 3,
        span: 1,
        slot: 2,
        len: 2,
        title: 'Design sync',
        sub: 'Q4 roadmap',
        tone: '',
        who: ['0', '5'],
      },
      {
        id: 'w1-e2',
        day: 4,
        span: 1,
        slot: 1,
        len: 2,
        title: '1:1 check-in',
        sub: 'Growth plan',
        tone: 'honey',
        who: ['0'],
      },
    ],
  },
  {
    title: 'Oct 5 – 10',
    days: [5, 6, 7, 8, 9, 10],
    events: [
      {
        id: 'w2-e0',
        day: 1,
        span: 3,
        slot: 0,
        len: 2,
        title: 'Q4 kickoff',
        sub: 'All hands · Studio',
        tone: 'dark',
        who: ['4', '0', '8'],
      },
      {
        id: 'w2-e1',
        day: 3,
        span: 2,
        slot: 5,
        len: 2,
        title: 'Offsite planning',
        sub: 'Porto, November',
        tone: '',
        who: ['7', '9'],
      },
    ],
  },
];

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TIME_LABELS = ['1:00 pm', '2:00 pm', '3:00 pm', '4:00 pm'];

const EMPTY_PEOPLE: Person[] = [];

function formatEventSchedule(week: CalendarWeek, ev: CalendarEvent): string {
  const startIdx = Math.min(DAY_NAMES.length - 1, Math.max(0, ev.day));
  const endIdx = Math.min(DAY_NAMES.length - 1, Math.max(startIdx, ev.day + ev.span - 1));
  const dayRange =
    startIdx === endIdx
      ? `${DAY_NAMES[startIdx]} ${week.days[startIdx]}`
      : `${DAY_NAMES[startIdx]} ${week.days[startIdx]} – ${DAY_NAMES[endIdx]} ${week.days[endIdx]}`;
  const hour = 1 + Math.floor(ev.slot / 2);
  const mins = ev.slot % 2 === 1 ? '30' : '00';
  return `${dayRange} · ${hour}:${mins} pm`;
}

export function CalendarCard({ people = EMPTY_PEOPLE }: CalendarCardProps) {
  const calGridRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [weekIdx, setWeekIdx] = useState(1); // Default to week 1

  const activeWeek = WEEKS[weekIdx];

  const navigateWeek = (dir: number) => {
    const nextIdx = weekIdx + dir;
    if (nextIdx < 0 || nextIdx >= WEEKS.length) return;

    if (!isReducedMotion() && calGridRef.current && titleRef.current) {
      const titleEl = titleRef.current;
      const dynEls = calGridRef.current.querySelectorAll('.cal__dyn');
      void loadGsap().then((gsap) => {
        gsap
          .timeline()
          .to([titleEl, ...dynEls], {
            x: -dir * 26,
            opacity: 0,
            duration: $(0.22),
            ease: 'power2.in',
            stagger: $(0.012),
          })
          .add(() => {
            setWeekIdx(nextIdx);
          });
      });
    } else {
      setWeekIdx(nextIdx);
    }
  };

  // Entrance animation when week changes after initial mount. Track the last
  // animated week (initialized to the initial week) instead of a boolean mount
  // flag: in StrictMode the mount effect runs twice, and the second run sees no
  // week change and returns without replaying the entrance.
  const lastAnimatedWeekRef = useRef(weekIdx);
  useEffect(() => {
    if (lastAnimatedWeekRef.current === weekIdx) return;
    lastAnimatedWeekRef.current = weekIdx;
    if (isReducedMotion() || !calGridRef.current || !titleRef.current) return;

    const titleEl = titleRef.current;
    const days = calGridRef.current.querySelectorAll('.cal__day');
    const events = calGridRef.current.querySelectorAll('.ev');
    const nowLine = calGridRef.current.querySelector<HTMLElement>('.cal__now');

    void loadGsap().then((gsap) => {
      gsap.fromTo(
        titleEl,
        { opacity: 0 },
        { opacity: 1, duration: $(0.45), ease: 'power3.out', clearProps: 'transform' }
      );

      gsap.fromTo(
        days,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: $(0.5), stagger: $(0.035), ease: 'power3.out', clearProps: 'transform' }
      );

      gsap.fromTo(
        events,
        { opacity: 0, y: 14, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: $(0.6), stagger: $(0.08), ease: 'back.out(1.7)', clearProps: 'transform' }
      );

      if (nowLine) {
        gsap.fromTo(
          nowLine,
          { scaleX: 0, transformOrigin: '0 50%' },
          { scaleX: 1, duration: $(0.9), ease: 'power3.inOut', clearProps: 'transform' }
        );
      }
    });
  }, [weekIdx]);

  const handleEventClick = (ev: CalendarEvent, e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    if (!isReducedMotion()) {
      void loadGsap().then((gsap) => {
        gsap.fromTo(
          btn,
          { scale: 0.96 },
          { scale: 1, duration: 0.5, ease: 'back.out(3)', clearProps: 'transform' }
        );
      });
    }
    triggerToast(`${ev.title} · ${ev.sub}`);
  };

  const prevLabel = weekIdx > 0 ? WEEKS[weekIdx - 1].title.split(' – ')[0] : 'Sep 14';
  const nextLabel = weekIdx < WEEKS.length - 1 ? WEEKS[weekIdx + 1].title.split(' – ')[0] : 'Oct 12';

  return (
    <article className="card card--cal" data-card>
      <header className="cal__head">
        <button
          className="pill-btn"
          type="button"
          id="cal-prev"
          aria-label={`${prevLabel}, previous week`}
          disabled={weekIdx === 0}
          onClick={() => navigateWeek(-1)}
        >
          <Icon name="chev-l" className="ico" aria-hidden="true" />
          <span id="cal-prev-lab">{prevLabel}</span>
        </button>

        <h2 className="cal__title" id="cal-title" ref={titleRef}>
          {activeWeek.title}
        </h2>

        <button
          className="pill-btn"
          type="button"
          id="cal-next"
          aria-label={`${nextLabel}, next week`}
          disabled={weekIdx === WEEKS.length - 1}
          onClick={() => navigateWeek(1)}
        >
          <span id="cal-next-lab">{nextLabel}</span>
          <Icon name="chev-r" className="ico" aria-hidden="true" />
        </button>
      </header>

      <div className="cal" id="cal" aria-live="polite" ref={calGridRef}>
        {/* Time Labels & horizontal rules */}
        {TIME_LABELS.map((time, tIdx) => (
          <React.Fragment key={time}>
            <span className="cal__time" style={{ gridRow: `${2 + tIdx * 2}` }}>
              {time}
            </span>
            <i className="cal__rule" style={{ gridRow: `${2 + tIdx * 2}` }} />
          </React.Fragment>
        ))}

        {/* Column divider guides */}
        {DAY_NAMES.map((d, dIdx) => (
          <i key={d} className="cal__col" style={{ gridColumn: `${2 + dIdx}` }} />
        ))}

        {/* Dynamic Days Header */}
        {activeWeek.days.map((dayNum, dIdx) => (
          <div
            key={`day-${dayNum}-${dIdx}`}
            className={`cal__day cal__dyn ${activeWeek.today === dIdx ? 'is-today' : ''}`}
            style={{ gridColumn: `${2 + dIdx}` }}
          >
            <span className="cal__dname">{DAY_NAMES[dIdx]}</span>
            <span className="cal__dnum">{dayNum}</span>
          </div>
        ))}

        {/* Dynamic Event Chips */}
        {activeWeek.events.map((ev, evIdx) => (
          <button
            key={ev.id}
            className={`ev cal__dyn ${ev.tone ? `ev--${ev.tone}` : ''}`}
            type="button"
            data-ev={evIdx}
            style={{
              gridColumn: `${2 + ev.day} / span ${ev.span}`,
              gridRow: `${2 + ev.slot} / span ${ev.len}`,
            }}
            onClick={(e) => handleEventClick(ev, e)}
          >
            <span className="ev__txt">
              <b>{ev.title}</b>
              <small>{ev.sub}</small>
            </span>
            <span className="avatars">
              {ev.who.map((personId) => {
                const person = people.find((p) => p.id === personId);
                const av = person?.av ?? DEFAULT_AVATAR_COLOR;
                return (
                  <span
                    key={`ev-av-${ev.id}-${personId}`}
                    className="avatar"
                    style={{ '--av': av } as React.CSSProperties}
                    aria-hidden="true"
                    dangerouslySetInnerHTML={{ __html: no(person?.look, av) }}
                  />
                );
              })}
            </span>
          </button>
        ))}

        {/* Live Now Line */}
        {activeWeek.now != null && (
          <>
            <span
              className="cal__now-time cal__dyn"
              style={{
                gridRow: `${2 + Math.floor(activeWeek.now)}`,
                '--f': (activeWeek.now % 1).toFixed(2),
              } as React.CSSProperties}
            >
              2:42 pm
            </span>
            <i
              className="cal__now cal__dyn"
              style={{
                gridRow: `${2 + Math.floor(activeWeek.now)}`,
                '--f': (activeWeek.now % 1).toFixed(2),
                '--today-col': activeWeek.today ?? 0,
              } as React.CSSProperties}
            />
          </>
        )}
      </div>

      {/* Compact mobile week agenda — prevents mid-word horizontal clipping on narrow screens */}
      <div
        className="cal-agenda"
        role="region"
        aria-live="polite"
        aria-label={`Week of ${activeWeek.title}`}
      >
        <ul className="cal-agenda__days">
          {activeWeek.days.map((dayNum, dIdx) => (
            <li
              key={`m-day-${dayNum}-${dIdx}`}
              className={`cal-agenda__day ${activeWeek.today === dIdx ? 'is-today' : ''}`}
            >
              <span className="cal__dname">{DAY_NAMES[dIdx]}</span>
              <span className="cal__dnum">{dayNum}</span>
            </li>
          ))}
        </ul>

        <div className="cal-agenda__list">
          {activeWeek.now != null && (
            <div className="cal-agenda__now" aria-hidden="true">
              <span className="cal-agenda__now-dot" />
              <span>Now · Tue 29, 2:42 pm</span>
            </div>
          )}
          {activeWeek.events.map((ev, evIdx) => (
            <button
              key={`m-${ev.id}`}
              className={`cal-agenda__item ${ev.tone ? `ev--${ev.tone}` : ''}`}
              type="button"
              data-ev-mobile={evIdx}
              onClick={(e) => handleEventClick(ev, e)}
            >
              <div className="cal-agenda__body">
                <span className="cal-agenda__when">{formatEventSchedule(activeWeek, ev)}</span>
                <b className="cal-agenda__title">{ev.title}</b>
                <small className="cal-agenda__sub">{ev.sub}</small>
              </div>
              <span className="avatars">
                {ev.who.map((personId) => {
                  const person = people.find((p) => p.id === personId);
                  const av = person?.av ?? DEFAULT_AVATAR_COLOR;
                  return (
                    <span
                      key={`ev-m-av-${ev.id}-${personId}`}
                      className="avatar"
                      style={{ '--av': av } as React.CSSProperties}
                      aria-hidden="true"
                      dangerouslySetInnerHTML={{ __html: no(person?.look, av) }}
                    />
                  );
                })}
              </span>
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}
