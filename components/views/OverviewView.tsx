'use client';

import React, { useRef, useEffect } from 'react';
import { loadGsap } from '@/lib/gsap-loader';
import { $, isReducedMotion } from '@/lib/motion';
import { Icon } from '@/components/ui/Icon';
import { ProfileCard } from '@/components/cards/ProfileCard';
import { ProgressCard } from '@/components/cards/ProgressCard';
import { TimeTrackerCard } from '@/components/cards/TimeTrackerCard';
import { OnboardingCard } from '@/components/cards/OnboardingCard';
import { AccordionCard } from '@/components/cards/AccordionCard';
import { CalendarCard } from '@/components/cards/CalendarCard';
import { GrowthRoiCard } from '@/components/cards/GrowthRoiCard';
import type { Person, ViewType } from '@/lib/types';

export interface OverviewViewProps {
  active: boolean;
  greetingName?: string;
  workdayHours?: number;
  people?: Person[];
  onOpenDemo?: () => void;
  onNavigateView?: (view: ViewType) => void;
}

const EMPTY_PEOPLE: Person[] = [];

export function OverviewView({
  active,
  greetingName = 'Person 05',
  workdayHours = 8,
  people = EMPTY_PEOPLE,
  onOpenDemo,
  onNavigateView,
}: OverviewViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const prevStateRef = useRef({ active, greetingName });

  const greetingText = `Good afternoon, ${greetingName}`;
  const rosterTotal = people.length || 10;
  const onboardingTotal = people.length
    ? people.filter((p) => p.status === 'New' || p.status === 'Invited').length
    : 2;
  const payrollTotal = people.length
    ? Math.min(6, people.filter((p) => p.status !== 'Away' && p.status !== 'On leave').length)
    : 6;

  // Character split animation on active/greeting change after initial SSR paint
  useEffect(() => {
    const prev = prevStateRef.current;
    const changed = prev.active !== active || prev.greetingName !== greetingName;
    prevStateRef.current = { active, greetingName };
    if (!changed) {
      return;
    }
    if (!active || isReducedMotion() || !titleRef.current) return;

    const titleEl = titleRef.current;
    void loadGsap().then((gsap) => {
      gsap.fromTo(
        titleEl,
        { y: 10, opacity: 0.72 },
        {
          y: 0,
          opacity: 1,
          duration: $(0.45),
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    });
  }, [active, greetingName]);

  return (
    <div
      ref={containerRef}
      className={`view ${active ? 'is-active' : ''}`}
      id="view-overview"
      data-view-panel="overview"
      hidden={!active}
    >
      <div id="overview" tabIndex={-1} className="sr-only" />

      <div className="hello">
        <div className="hello__top">
          <div className="hello__title-wrap">
            <h1
              ref={titleRef}
              className="hello__title"
              data-split
            >
              {greetingText}
            </h1>
            <p className="view__subtitle">
              Tue Sep 29 · Q3 workspace overview
            </p>
          </div>

          <div className="hello__badge-row">
            <span className="hello__status-pill">
              <span className="landing-live-badge__dot" aria-hidden="true" />
              Q3 operations · Live workspace
            </span>
          </div>
        </div>

        <div className="hello__row">
          <div className="rail" aria-label="Hiring pipeline this quarter">
            <div className="rail__stacked" aria-hidden="true">
              <span className="rail__seg rail__seg--ink" style={{ flex: 17 }} />
              <span className="rail__seg rail__seg--honey" style={{ flex: 15 }} />
              <span className="rail__seg rail__seg--hatch" style={{ flex: 56 }} />
              <span className="rail__seg rail__seg--line" style={{ flex: 12 }} />
            </div>

            <div className="seg seg--ink" style={{ '--w': 17 } as React.CSSProperties}>
              <span className="seg__label">
                <i className="seg__dot seg__dot--ink" aria-hidden="true" />
                <span>Interviews</span>
                <b className="seg__pct-mobile">17%</b>
              </span>
              <span className="seg__bar">
                <i className="seg__fill" data-fill />
                <b className="seg__num" data-count="17" data-suffix="%">
                  17%
                </b>
              </span>
            </div>

            <div className="seg seg--honey" style={{ '--w': 15 } as React.CSSProperties}>
              <span className="seg__label">
                <i className="seg__dot seg__dot--honey" aria-hidden="true" />
                <span>Hired</span>
                <b className="seg__pct-mobile">15%</b>
              </span>
              <span className="seg__bar">
                <i className="seg__fill" data-fill />
                <b className="seg__num" data-count="15" data-suffix="%">
                  15%
                </b>
              </span>
            </div>

            <div className="seg seg--hatch" style={{ '--w': 56 } as React.CSSProperties}>
              <span className="seg__label">
                <i className="seg__dot seg__dot--hatch" aria-hidden="true" />
                <span>Project time</span>
                <b className="seg__pct-mobile">56%</b>
              </span>
              <span className="seg__bar">
                <i className="seg__fill" data-fill>
                  <i className="seg__stripes" />
                </i>
                <b className="seg__num" data-count="56" data-suffix="%">
                  56%
                </b>
              </span>
            </div>

            <div className="seg seg--line" style={{ '--w': 12 } as React.CSSProperties}>
              <span className="seg__label">
                <i className="seg__dot seg__dot--line" aria-hidden="true" />
                <span>Output</span>
                <b className="seg__pct-mobile">12%</b>
              </span>
              <span className="seg__bar">
                <i className="seg__fill" data-fill />
                <b className="seg__num" data-count="12" data-suffix="%">
                  12%
                </b>
              </span>
            </div>
          </div>

          <dl className="stats">
            <div className="stat">
              <dt className="stat__lab">
                <span className="stat__ico" aria-hidden="true">
                  <Icon name="users" className="ico" aria-hidden="true" />
                </span>
                People
              </dt>
              <dd className="stat__num" data-count={String(rosterTotal)}>
                {rosterTotal}
              </dd>
            </div>
            <div className="stat">
              <dt className="stat__lab">
                <span className="stat__ico" aria-hidden="true">
                  <Icon name="user-plus" className="ico" aria-hidden="true" />
                </span>
                New hires
              </dt>
              <dd className="stat__num" data-count={String(onboardingTotal)}>
                {onboardingTotal}
              </dd>
            </div>
            <div className="stat">
              <dt className="stat__lab">
                <span className="stat__ico" aria-hidden="true">
                  <Icon name="doc" className="ico" aria-hidden="true" />
                </span>
                Payroll
              </dt>
              <dd className="stat__num" data-count={String(payrollTotal)}>
                {payrollTotal}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="bento">
        <ProfileCard />
        <ProgressCard />
        <TimeTrackerCard
          workdayHours={workdayHours}
          onOpenTimesheet={onNavigateView ? () => onNavigateView('payroll') : undefined}
        />
        <OnboardingCard />
        <AccordionCard />
        <CalendarCard people={people} />
      </div>

      <div className="overview__roi">
        <GrowthRoiCard onOpenDemo={onOpenDemo} />
      </div>
    </div>
  );
}
