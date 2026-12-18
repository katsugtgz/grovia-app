import React from 'react';
import type { Person } from '@/lib/types';

export interface PeopleSummaryStripProps {
  people: Person[];
}

export function PeopleSummaryStrip({ people }: PeopleSummaryStripProps) {
  if (people.length === 0) return null;

  const activeCount = people.filter((p) => p.status === 'Active').length;
  const newCount = people.filter((p) => p.status === 'New' || p.status === 'Invited').length;
  const awayCount = people.filter((p) => p.status === 'Away' || p.status === 'On leave').length;
  const teamsCount = new Set(people.map((p) => p.team).filter(Boolean)).size;
  const activePct = Math.round((activeCount / people.length) * 100);

  return (
    <div className="people-summary" aria-label="Directory summary">
      <div className="people-kpi">
        <span className="people-kpi__label">
          <i className="people-kpi__dot people-kpi__dot--active" aria-hidden="true" />
          Active roster
        </span>
        <div className="people-kpi__bottom">
          <strong className="people-kpi__val">{activeCount}</strong>
          <span className="people-kpi__sub">{activePct}% of roster</span>
        </div>
      </div>
      <div className="people-kpi">
        <span className="people-kpi__label">
          <i className="people-kpi__dot people-kpi__dot--new" aria-hidden="true" />
          New &amp; onboarding
        </span>
        <div className="people-kpi__bottom">
          <strong className="people-kpi__val">{newCount}</strong>
          <span className="people-kpi__sub">Day-1 track</span>
        </div>
      </div>
      <div className="people-kpi">
        <span className="people-kpi__label">
          <i className="people-kpi__dot people-kpi__dot--away" aria-hidden="true" />
          Away / leave
        </span>
        <div className="people-kpi__bottom">
          <strong className="people-kpi__val">{awayCount}</strong>
          <span className="people-kpi__sub">Scheduled PTO</span>
        </div>
      </div>
      <div className="people-kpi">
        <span className="people-kpi__label">
          <i className="people-kpi__dot people-kpi__dot--teams" aria-hidden="true" />
          Departments
        </span>
        <div className="people-kpi__bottom">
          <strong className="people-kpi__val">{teamsCount}</strong>
          <span className="people-kpi__sub">Core org teams</span>
        </div>
      </div>
    </div>
  );
}
