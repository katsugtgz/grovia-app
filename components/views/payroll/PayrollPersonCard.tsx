'use client';

import React from 'react';
import { Icon } from '@/components/ui/Icon';
import type { Person } from '@/lib/types';
import { no } from '@/lib/template-core';
import { formatCurrency } from '@/lib/pdf-generator';

export interface PayrollPersonCardProps {
  currentPerson: Person;
  heroAvRef: React.RefObject<HTMLSpanElement | null>;
  nameRef: React.RefObject<HTMLHeadingElement | null>;
  roleRef: React.RefObject<HTMLParagraphElement | null>;
  ptoVal: number;
  learningVal: number;
  hoursPlanVal: number;
  onDownloadDoc: (type: 'contract' | 'payslip') => void;
}

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

function formatPayrollStart(since?: string, hireDate?: string): string {
  if (hireDate && (!since || since === 'Sample date')) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(hireDate.trim());
    if (match) {
      const monthIdx = Number(match[2]) - 1;
      const day = Number(match[3]);
      if (monthIdx >= 0 && monthIdx < 12 && day >= 1 && day <= 31) {
        return `${MONTH_NAMES[monthIdx]} ${day}, ${match[1]}`;
      }
    }
  }
  return since || hireDate || '—';
}

function isPlaceholderMeta(value?: string): boolean {
  return !value || value.includes('Not provided');
}

export function PayrollPersonCard({
  currentPerson,
  heroAvRef,
  nameRef,
  roleRef,
  ptoVal,
  learningVal,
  hoursPlanVal,
  onDownloadDoc,
}: PayrollPersonCardProps) {
  return (
    <aside className="card card--person" data-card id="person">
      <div className="person__hero">
        <span
          ref={heroAvRef}
          className="avatar avatar--xl"
          id="person-av"
          style={{ '--av': currentPerson.av } as React.CSSProperties}
          aria-hidden="true"
          dangerouslySetInnerHTML={{
            __html: no(currentPerson.look, currentPerson.av),
          }}
        />
        <h2 className="person__name" id="person-name" ref={nameRef}>
          {currentPerson.name}
        </h2>
        <p className="person__role" id="person-role" ref={roleRef}>
          {currentPerson.role} · {currentPerson.team}
        </p>
      </div>

      <dl className="info" id="person-info">
        <div>
          <dt>
            <Icon name="mail" className="ico" aria-hidden="true" />
            Email
          </dt>
          <dd>{currentPerson.email}</dd>
        </div>
        <div>
          <dt>
            <Icon name="pin" className="ico" aria-hidden="true" />
            Based in
          </dt>
          <dd>{currentPerson.city}</dd>
        </div>
        <div>
          <dt>
            <Icon name="flag" className="ico" aria-hidden="true" />
            Started
          </dt>
          <dd>{formatPayrollStart(currentPerson.since, currentPerson.hireDate)}</dd>
        </div>
        {!isPlaceholderMeta(currentPerson.bday) ? (
          <div>
            <dt>
              <Icon name="cake" className="ico" aria-hidden="true" />
              Birthday
            </dt>
            <dd>{currentPerson.bday}</dd>
          </div>
        ) : (
          <div>
            <dt>
              <Icon name="doc" className="ico" aria-hidden="true" />
              Pay rate
            </dt>
            <dd>${currentPerson.rate ?? 40}/hr · 1.5× OT</dd>
          </div>
        )}
        {!isPlaceholderMeta(currentPerson.phone) ? (
          <div>
            <dt>
              <Icon name="phone" className="ico" aria-hidden="true" />
              Phone
            </dt>
            <dd>{currentPerson.phone}</dd>
          </div>
        ) : (
          <div>
            <dt>
              <Icon name="check" className="ico" aria-hidden="true" />
              Status
            </dt>
            <dd>In review · Sep 30</dd>
          </div>
        )}
      </dl>

      <div className="person__section-head">
        <h3 className="person__sub">Documents</h3>
        <span className="person__sub-pill">2 PDFs</span>
      </div>
      <div className="docs">
        <button
          className="doc"
          type="button"
          data-doc="contract"
          aria-label="Download Contract.pdf"
          onClick={() => onDownloadDoc('contract')}
        >
          <span className="doc__badge" aria-hidden="true">
            <Icon name="doc" className="ico" aria-hidden="true" />
          </span>
          <span>Contract.pdf</span>
          <Icon name="download" className="ico doc__dl" aria-hidden="true" />
        </button>
        <button
          className="doc"
          type="button"
          data-doc="payslip"
          aria-label="Download Payslip-09.pdf"
          onClick={() => onDownloadDoc('payslip')}
        >
          <span className="doc__badge" aria-hidden="true">
            <Icon name="doc" className="ico" aria-hidden="true" />
          </span>
          <span>Payslip-09.pdf</span>
          <Icon name="download" className="ico doc__dl" aria-hidden="true" />
        </button>
      </div>

      <div className="person__section-head">
        <h3 className="person__sub">Allowances &amp; pacing</h3>
        <span className="person__sub-pill">Sep 2026</span>
      </div>
      <div className="meters" id="person-meters">
        <div className="meter">
          <p className="meter__top">
            <span className="meter__label-row">
              <span>Paid time off</span>
              <span className="meter__pill meter__pill--soft">{ptoVal} left</span>
            </span>
            <b>{Math.max(0, 25 - ptoVal)} / 25 days used</b>
          </p>
          <p className="meter__bar">
            <i
              className="meter__fill meter__fill--ok"
              style={{
                display: 'block',
                transform: `scaleX(${Math.min(1, Math.max(0, 25 - ptoVal) / 25)})`,
                transformOrigin: '0 50%',
              }}
              data-to={Math.min(1, Math.max(0, 25 - ptoVal) / 25).toFixed(3)}
            />
          </p>
        </div>

        <div className="meter">
          <p className="meter__top">
            <span className="meter__label-row">
              <span>Learning budget</span>
              {learningVal >= 1200 ? <span className="meter__pill">100% used</span> : null}
            </span>
            <b>
              {formatCurrency(learningVal)} / {formatCurrency(1200)}
            </b>
          </p>
          <p className="meter__bar">
            <i
              className={`meter__fill ${learningVal >= 1200 ? 'meter__fill--capped' : 'meter__fill--ok'}`}
              style={{
                display: 'block',
                transform: `scaleX(${Math.min(1, learningVal / 1200)})`,
                transformOrigin: '0 50%',
              }}
              data-to={Math.min(1, learningVal / 1200).toFixed(3)}
            />
          </p>
        </div>

        <div className="meter">
          <p className="meter__top">
            <span className="meter__label-row">
              <span>Hours vs plan</span>
              <span className="meter__pill meter__pill--soft">
                {Math.min(100, Math.round((hoursPlanVal / 168) * 100))}%
              </span>
            </span>
            <b>{hoursPlanVal} / 168 hrs logged</b>
          </p>
          <p className="meter__bar">
            <i
              className="meter__fill meter__fill--ok"
              style={{
                display: 'block',
                transform: `scaleX(${Math.min(1, hoursPlanVal / 168)})`,
                transformOrigin: '0 50%',
              }}
              data-to={Math.min(1, hoursPlanVal / 168).toFixed(3)}
            />
          </p>
        </div>
      </div>
    </aside>
  );
}
