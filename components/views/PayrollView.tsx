'use client';

import React, { useRef, useEffect, useState, useMemo } from 'react';
import { loadGsap } from '@/lib/gsap-loader';
import { $, isReducedMotion } from '@/lib/motion';
import type { Person } from '@/lib/types';
import {
  generateContractPdf,
  generatePayslipPdf,
  downloadPdf,
} from '@/lib/pdf-generator';
import { triggerToast } from '@/lib/toast';
import { PayrollRoster } from './payroll/PayrollRoster';
import { PayrollTimesheet, type TimesheetDay } from './payroll/PayrollTimesheet';
import { PayrollPersonCard } from './payroll/PayrollPersonCard';

export interface PayrollViewProps {
  active: boolean;
  people: Person[];
}

function createPrng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function calculateTimesheet(personIndex: number): TimesheetDay[] {
  const prng = createPrng(97 + personIndex * 131);
  const days: TimesheetDay[] = [];

  for (let d = 1; d <= 30; d++) {
    const r = d % 7;
    const isOff = r === 5 || r === 6;
    if (isOff || d > 29) {
      days.push({ d, off: isOff });
      continue;
    }
    const rand = prng();
    if (rand < 0.07) {
      days.push({ d, leave: 1, h: 0 });
    } else {
      const hours =
        rand > 0.8
          ? 8.5 + Math.round(prng() * 4) / 2
          : 7 + Math.round(prng() * 2) / 2;
      days.push({ d, h: hours });
    }
  }
  return days;
}

// Preserve the original demo roster and its timesheets regardless of People ordering.
const DEMO_PAYROLL_IDS = ['0', '1', '2', '3', '5', '6'];

function timesheetSeedIndex(id: string): number {
  if (DEMO_PAYROLL_IDS.includes(id)) return Number(id);

  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (Math.imul(31, hash) + id.charCodeAt(i)) >>> 0;
  }
  return 7 + hash % 1_000_000;
}

export function PayrollView({ active, people }: PayrollViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const heroAvRef = useRef<HTMLSpanElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const roleRef = useRef<HTMLParagraphElement>(null);
  const monthGridRef = useRef<HTMLDivElement>(null);

  const demoRoster = DEMO_PAYROLL_IDS.flatMap((id) => {
    const person = people.find((candidate) => candidate.id === id);
    return person ? [person] : [];
  });
  const roster = demoRoster.length ? demoRoster : people;
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(roster[0]?.id ?? null);
  const currentPerson = roster.find((person) => person.id === selectedPersonId) ?? roster[0];
  const currentPersonId = currentPerson?.id;
  const sampleIndex = currentPersonId === undefined ? 0 : timesheetSeedIndex(currentPersonId);
  const timesheetDays = useMemo(() => calculateTimesheet(sampleIndex), [sampleIndex]);

  const timesheetSummary = useMemo(() => {
    const worked = timesheetDays.reduce((acc, day) => acc + (day.h || 0), 0);
    const ot = timesheetDays.reduce(
      (acc, day) => acc + Math.max(0, (day.h || 0) - 8),
      0
    );
    const leave = timesheetDays.filter((day) => day.leave).length * 8;
    return { worked, ot, leave };
  }, [timesheetDays]);

  const rate = currentPerson?.rate ?? 40;
  const totalPay =
    timesheetSummary.worked * rate + timesheetSummary.ot * rate * 0.5;

  const totalHoursCombined = timesheetSummary.worked + timesheetSummary.leave;
  const workPct =
    totalHoursCombined > 0
      ? Math.max(
          1,
          Math.round(
            ((timesheetSummary.worked - timesheetSummary.ot) /
              totalHoursCombined) *
              100
          )
        )
      : 0;
  const otPct =
    totalHoursCombined > 0
      ? Math.max(
          1,
          Math.round((timesheetSummary.ot / totalHoursCombined) * 100)
        )
      : 0;
  const leavePct =
    totalHoursCombined > 0
      ? Math.max(
          1,
          Math.round((timesheetSummary.leave / totalHoursCombined) * 100)
        )
      : 0;

  const ptoVal = 18 - (sampleIndex % 5) * 2;
  const learningVal = 1200 - (sampleIndex % 10) * 110;
  const hoursPlanVal = Math.round(timesheetSummary.worked);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!roster.length) return;
    const direction = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1
      : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!direction) return;

    e.preventDefault();
    const index = roster.findIndex((person) => person.id === currentPersonId);
    setSelectedPersonId(roster[(index + direction + roster.length) % roster.length].id);
  };

  useEffect(() => {
    if (!active || isReducedMotion()) return;
    let cancelled = false;

    void loadGsap().then((gsap) => {
      if (cancelled) return;
      if (heroAvRef.current) {
        gsap.fromTo(
          heroAvRef.current,
          { scale: 0.6, opacity: 0, rotation: -8 },
          { scale: 1, opacity: 1, rotation: 0, duration: $(0.7), ease: 'back.out(2)' }
        );
      }

      if (nameRef.current && roleRef.current) {
        gsap.fromTo(
          [nameRef.current, roleRef.current],
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: $(0.5), stagger: $(0.05), ease: 'power3.out' }
        );
      }

      if (monthGridRef.current) {
        const chips = monthGridRef.current.querySelectorAll('.mday__chip');
        if (chips.length) {
          gsap.fromTo(
            chips,
            { scale: 0.4, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: $(0.45),
              ease: 'back.out(2.5)',
              stagger: $(0.012),
            }
          );
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [active, currentPersonId]);

  const handleDownloadDoc = (type: 'contract' | 'payslip') => {
    if (!currentPerson) return;
    const firstName = currentPerson.name.split(' ')[0];
    const filename =
      type === 'contract'
        ? `Contract-${firstName}.pdf`
        : `Payslip-09-${firstName}.pdf`;

    const blob =
      type === 'contract'
        ? generateContractPdf(currentPerson)
        : generatePayslipPdf(currentPerson, timesheetSummary);

    downloadPdf(blob, filename);
    triggerToast(`${filename} downloaded`);
  };

  if (!active) {
    return (
      <div
        ref={containerRef}
        className="view"
        id="view-payroll"
        data-view-panel="payroll"
        hidden
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className="view is-active"
      id="view-payroll"
      data-view-panel="payroll"
    >
      <div id="payroll-anchor" tabIndex={-1} className="sr-only" />

      <div className="view__head view__head--compact">
        <div className="view__title-wrap">
          <h1 className="hello__title">Payroll</h1>
          <p className="view__subtitle">
            September 2026 · {roster.length} {roster.length === 1 ? 'teammate' : 'teammates'} in cycle
          </p>
        </div>
        <div className="hello__badge-row">
          <div className="payroll-transit" aria-label="Payroll cycle progress">
            <span className="payroll-transit__stop is-done">
              <i aria-hidden="true" />
              Sep 1 Open
            </span>
            <span className="payroll-transit__wire is-done" aria-hidden="true" />
            <span className="payroll-transit__stop is-now">
              <i aria-hidden="true" />
              Sep 29 Review
            </span>
            <span className="payroll-transit__wire" aria-hidden="true" />
            <span className="payroll-transit__stop">
              <i aria-hidden="true" />
              Sep 30 Payout
            </span>
          </div>
        </div>
      </div>

      {!currentPerson ? (
        <div className="payroll">
          <p className="table__empty">No roster data available for your role.</p>
        </div>
      ) : (
        <div className="payroll">
        <PayrollRoster
          people={roster}
          selectedPersonId={currentPerson.id}
          onSelectPerson={setSelectedPersonId}
          onKeyDown={handleKeyDown}
        />

        <PayrollTimesheet
          personName={currentPerson.name}
          hourlyRate={rate}
          monthGridRef={monthGridRef}
          workedHours={timesheetSummary.worked}
          totalPay={totalPay}
          workPct={workPct}
          otPct={otPct}
          leavePct={leavePct}
          timesheetDays={timesheetDays}
        />

        <PayrollPersonCard
          currentPerson={currentPerson}
          heroAvRef={heroAvRef}
          nameRef={nameRef}
          roleRef={roleRef}
          ptoVal={ptoVal}
          learningVal={learningVal}
          hoursPlanVal={hoursPlanVal}
          onDownloadDoc={handleDownloadDoc}
        />
        </div>
      )}
    </div>
  );
}
