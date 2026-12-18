'use client';

import React from 'react';
import { Icon } from '@/components/ui/Icon';
import type { Person } from '@/lib/types';
import { no } from '@/lib/template-core';

export interface PeopleTableProps {
  active?: boolean;
  tbodyRef: React.RefObject<HTMLDivElement | null>;
  filteredPeople: Person[];
  selectedIds: Set<string>;
  allSelected: boolean;
  onToggleSelectAll: (e: React.MouseEvent) => void;
  onToggleRowSelect: (id: string, e: React.MouseEvent | React.KeyboardEvent) => void;
}

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

function formatStartDate(since?: string, hireDate?: string): string {
  if (hireDate && (!since || since === 'Sample date')) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(hireDate.trim());
    if (match) {
      const year = match[1];
      const monthIdx = Number(match[2]) - 1;
      const day = Number(match[3]);
      if (monthIdx >= 0 && monthIdx < 12 && day >= 1 && day <= 31) {
        return `${MONTH_NAMES[monthIdx]} ${day}, ${year}`;
      }
    }
  }
  return since || hireDate || '—';
}

export function PeopleTable({
  active = true,
  tbodyRef,
  filteredPeople,
  selectedIds,
  allSelected,
  onToggleSelectAll,
  onToggleRowSelect,
}: PeopleTableProps) {
  const isIndeterminate = selectedIds.size > 0 && !allSelected;

  return (
    <div className="card card--table" data-card>
      <div className="table" aria-label="Team members">
        <div className="trow trow--head">
          <span className="c-check">
            <button
              type="button"
              className={`check check--head ${allSelected ? 'is-checked' : ''} ${isIndeterminate ? 'is-indeterminate' : ''}`.trim()}
              aria-label="Select all teammates"
              aria-checked={allSelected ? true : isIndeterminate ? 'mixed' : false}
              role="checkbox"
              onClick={onToggleSelectAll}
            >
              {isIndeterminate ? (
                <span className="check__dash" aria-hidden="true" />
              ) : (
                <Icon name="check" className="ico" aria-hidden="true" />
              )}
            </button>
          </span>
          <span className="c-name trow__col-head is-sorted">
            Name <span className="trow__sort is-active" aria-hidden="true">↑</span>
          </span>
          <span className="c-role trow__col-head">Role</span>
          <span className="c-team trow__col-head">
            Team <span className="trow__sort" aria-hidden="true">↕</span>
          </span>
          <span className="c-city trow__col-head">Location</span>
          <span className="c-since trow__col-head">
            Started <span className="trow__sort" aria-hidden="true">↕</span>
          </span>
          <span className="c-status trow__col-head">
            Status <span className="trow__sort" aria-hidden="true">↕</span>
          </span>
        </div>

        <div className="tbody" id="people" ref={tbodyRef}>
          {filteredPeople.map((person) => {
            const isSelected = selectedIds.has(person.id);
            const statusClass =
              person.status === 'Away' || person.status === 'On leave'
                ? 'status--away'
                : person.status === 'New'
                ? 'status--new'
                : person.status === 'Invited'
                ? 'status--invited'
                : '';

            return (
              <button
                key={person.id}
                type="button"
                className={`trow ${isSelected ? 'is-sel' : ''}`}
                data-i={person.id}
                data-team={person.team}
                aria-pressed={isSelected}
                onClick={(e) => onToggleRowSelect(person.id, e)}
              >
                <span className="trow__bg" aria-hidden="true" />
                <span className="c-check">
                  <span className="check">
                    <Icon name="check" className="ico" aria-hidden="true" />
                  </span>
                </span>

                <span className="c-name trow__name">
                  <span
                    className="avatar"
                    style={{ '--av': person.av } as React.CSSProperties}
                    aria-hidden="true"
                    dangerouslySetInnerHTML={
                      active ? { __html: no(person.look, person.av) } : undefined
                    }
                  />
                  <span>{person.name}</span>
                </span>

                <span className="c-role trow__cell">
                  {person.role}
                </span>
                <span className="c-team trow__cell">
                  <span className={`team-chip team-chip--${(person.team || '').toLowerCase()}`}>
                    <i className={`team-dot team-dot--${(person.team || '').toLowerCase()}`} aria-hidden="true" />
                    {person.team}
                  </span>
                </span>
                <span className="c-city trow__cell">
                  {person.city}
                </span>
                <span className="c-since trow__cell trow__cell--num">
                  {formatStartDate(person.since, person.hireDate)}
                </span>

                <span className="c-status">
                  <span className={`status ${statusClass}`.trim()}>
                    {person.status}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <p
          className="table__empty"
          id="people-empty"
          hidden={filteredPeople.length > 0}
        >
          Nobody matches that yet.
        </p>
      </div>
    </div>
  );
}
