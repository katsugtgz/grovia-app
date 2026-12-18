'use client';

import React from 'react';
import type { Person } from '@/lib/types';
import { no } from '@/lib/template-core';

export interface PayrollRosterProps {
  people: Person[];
  selectedPersonId: string;
  onSelectPerson: (id: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

export function PayrollRoster({
  people,
  selectedPersonId,
  onSelectPerson,
  onKeyDown,
}: PayrollRosterProps) {
  return (
    <aside className="card card--roster" data-card>
      <div className="roster__head">
        <h2 className="card__title">Team</h2>
        <div className="roster__head-meta">
          <span className="roster__swipe-cue" aria-hidden="true">
            Swipe ›
          </span>
          <span className="roster__count">
            {people.length} {people.length === 1 ? 'person' : 'people'}
          </span>
        </div>
      </div>
      <ul
        className="roster"
        id="roster"
        role="listbox"
        aria-label="Choose a person"
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        {people.map((person) => {
          const isSelected = selectedPersonId === person.id;

          return (
            <li key={person.id}>
              <button
                className={`roster__item ${isSelected ? 'is-sel' : ''}`}
                type="button"
                role="option"
                data-i={person.id}
                aria-selected={isSelected}
                onClick={() => onSelectPerson(person.id)}
              >
                <span
                  className="avatar"
                  style={{ '--av': person.av } as React.CSSProperties}
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: no(person.look, person.av) }}
                />
                <span className="roster__txt">
                  <b>{person.name}</b>
                  <small>{person.role}</small>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="roster__summary" aria-label="Payroll cycle summary">
        <div className="roster__summary-row">
          <span className="roster__summary-kicker">Cycle status</span>
          <span className="roster__status-pill">
            <i className="landing-live-badge__dot" aria-hidden="true" />
            In review
          </span>
        </div>
        <div className="roster__progress">
          <div className="roster__progress-meta">
            <span>Timesheets approved</span>
            <b>
              {people.length} / {people.length}
            </b>
          </div>
          <span className="roster__progress-bar" aria-hidden="true">
            <i />
          </span>
        </div>
        <dl className="roster__summary-grid">
          <div>
            <dt>Period</dt>
            <dd>Sep 2026</dd>
          </div>
          <div>
            <dt>Payout date</dt>
            <dd>Sep 30</dd>
          </div>
          <div>
            <dt>Batch scope</dt>
            <dd>Active cycle</dd>
          </div>
          <div>
            <dt>Batch docs</dt>
            <dd>{people.length * 2} PDFs</dd>
          </div>
        </dl>
      </div>
    </aside>
  );
}
