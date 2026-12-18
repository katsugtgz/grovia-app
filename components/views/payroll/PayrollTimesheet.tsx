'use client';

import React from 'react';
import { Icon } from '@/components/ui/Icon';
import { triggerToast } from '@/lib/toast';
import { formatCurrency } from '@/lib/pdf-generator';

export interface TimesheetDay {
  d: number;
  off?: boolean;
  leave?: number;
  h?: number;
}

export interface PayrollTimesheetProps {
  personName?: string;
  hourlyRate?: number;
  monthGridRef: React.RefObject<HTMLDivElement | null>;
  workedHours: number;
  totalPay: number;
  workPct: number;
  otPct: number;
  leavePct: number;
  timesheetDays: TimesheetDay[];
}

const DAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TRAILING_OCT_DAYS = [1, 2, 3, 4];

export function PayrollTimesheet({
  personName,
  hourlyRate,
  monthGridRef,
  workedHours,
  totalPay,
  workPct,
  otPct,
  leavePct,
  timesheetDays,
}: PayrollTimesheetProps) {
  return (
    <section className="card card--month" data-card>
      <header className="month__head">
        <div className="month__sum-wrap">
          <span className="month__kicker">
            {personName
              ? `${personName} · ${hourlyRate ? `$${hourlyRate}/hr base · ` : ''}1.5× OT`
              : 'Monthly payroll · Gross incl. OT'}
          </span>
          <p className="month__sum">
            <span className="month__hours-group">
              <span className="big" id="pay-hours">
                {workedHours.toFixed(1)}
              </span>
              <span className="month__unit">hrs</span>
            </span>
            <span className="month__sep" aria-hidden="true">·</span>
            <span className="big" id="pay-amount">
              {formatCurrency(totalPay)}
            </span>
          </p>
        </div>

        <div className="month__stepper" role="group" aria-label="Pay period">
          <button
            type="button"
            className="month__step-btn"
            aria-label="Previous pay period"
            onClick={() => triggerToast('Showing current cycle · September 2026')}
          >
            <Icon name="chev-l" className="ico" aria-hidden="true" />
          </button>
          <span className="month__period">September 2026</span>
          <button
            type="button"
            className="month__step-btn"
            aria-label="Next pay period"
            onClick={() => triggerToast('October 2026 cycle opens Oct 1')}
          >
            <Icon name="chev-r" className="ico" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="pay-breakdown" id="pay-rail">
        <div className="pay-breakdown__keys">
          <span className="pay-breakdown__key">
            <i className="month__legend-dot month__legend-dot--work" aria-hidden="true" />
            <span>Work hours</span>
            <b>{workPct}%</b>
          </span>
          <span className="pay-breakdown__key">
            <i className="month__legend-dot month__legend-dot--ot" aria-hidden="true" />
            <span>Overtime</span>
            <b>{otPct}%</b>
          </span>
          <span className="pay-breakdown__key">
            <i className="month__legend-dot month__legend-dot--leave" aria-hidden="true" />
            <span>Leave</span>
            <b>{leavePct}%</b>
          </span>
          <span className="pay-breakdown__key pay-breakdown__key--today">
            <i className="month__legend-dot month__legend-dot--today" aria-hidden="true" />
            <span>Today (29)</span>
          </span>
        </div>
        <div className="pay-breakdown__track" aria-hidden="true">
          <span
            className="pay-breakdown__seg pay-breakdown__seg--work"
            style={{ flexGrow: Math.max(1, workPct) }}
          />
          {otPct > 0 ? (
            <span
              className="pay-breakdown__seg pay-breakdown__seg--ot"
              style={{ flexGrow: Math.max(1, otPct) }}
            />
          ) : null}
          {leavePct > 0 ? (
            <span
              className="pay-breakdown__seg pay-breakdown__seg--leave"
              style={{ flexGrow: Math.max(1, leavePct) }}
            />
          ) : null}
        </div>
      </div>

      <div className="month" id="month" ref={monthGridRef}>
        {DAY_HEADERS.map((name) => (
          <span key={name} className="month__dname">
            {name}
          </span>
        ))}
        {/* September 2026 starts Tuesday -> leading Aug 31 ghost tile */}
        <div className="mday is-pad" aria-hidden="true">
          <span className="mday__n">31</span>
        </div>

        {timesheetDays.map((day) => {
          const isToday = day.d === 29;
          const isPayout = day.d === 30;
          const isOff = day.off;
          const hasLeave = day.leave;
          const hasOt = (day.h || 0) > 8;

          return (
            <div
              key={`mday-${day.d}`}
              className={`mday ${isOff ? 'is-off' : ''} ${isToday ? 'is-today' : ''} ${isPayout ? 'is-payout' : ''}`.trim()}
            >
              <div className="mday__head">
                <span className="mday__n">{day.d}</span>
              </div>
              {hasLeave ? (
                <span className="mday__chip mday__chip--leave">Leave</span>
              ) : day.h ? (
                <span className={`mday__chip ${hasOt ? 'mday__chip--ot' : ''}`}>
                  {day.h.toFixed(1)}h
                </span>
              ) : isPayout ? (
                <span className="mday__chip mday__chip--payout">Payout</span>
              ) : null}
            </div>
          );
        })}

        {/* Trailing Oct 1-4 ghost tiles to complete the 7x5 grid */}
        {TRAILING_OCT_DAYS.map((nextDay) => (
          <div key={`pad-next-${nextDay}`} className="mday is-pad" aria-hidden="true">
            <span className="mday__n">{nextDay}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
