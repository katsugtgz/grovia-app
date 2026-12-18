import React from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';

interface TransitStop {
  id: string;
  code: string;
  title: string;
  copy: string;
  metric: string;
  icon: IconName;
  active?: boolean;
}

const TRANSIT_STOPS: readonly TransitStop[] = [
  {
    id: 'pacing',
    code: 'L1',
    title: 'Live workday pacing',
    copy: 'Interactive time dial, weekly focus tracks, and sprint calendar.',
    metric: '6.6h avg',
    icon: 'alarm',
    active: true,
  },
  {
    id: 'directory',
    code: 'L2',
    title: 'Role-gated directory',
    copy: 'Searchable roster with department filters and instant CSV exports.',
    metric: 'Live sync',
    icon: 'users',
  },
  {
    id: 'payroll',
    code: 'L3',
    title: 'Audit-ready payroll',
    copy: 'Monthly timesheet breakdowns with instant contract & payslip PDFs.',
    metric: 'PDF ready',
    icon: 'doc',
  },
];

export function AuthTransitPanel() {
  return (
    <aside className="card auth-aside" aria-label="Workspace highlights">
      <div className="auth-aside__top">
        <div className="auth-aside__meta">
          <span className="auth-aside__badge">
            <span className="landing-live-badge__dot" aria-hidden="true" />
            Protected session
          </span>
          <span className="auth-aside__route-tag">3 connected modules</span>
        </div>

        <h2 className="auth-aside__title">
          Calm operations for modern people teams.
        </h2>
        <p className="auth-aside__copy">
          Sign in to coordinate onboarding checklists, track daily focus capacity, and verify
          monthly payroll inside one unified people workspace.
        </p>
      </div>

      <div className="auth-transit" aria-label="Connected workspace modules">
        <div className="auth-transit__rail" aria-hidden="true">
          <span className="auth-transit__seg is-active">
            <i className="auth-transit__dot" />
            Overview
          </span>
          <span className="auth-transit__link" />
          <span className="auth-transit__seg">
            <i className="auth-transit__dot" />
            People
          </span>
          <span className="auth-transit__link" />
          <span className="auth-transit__seg">
            <i className="auth-transit__dot" />
            Payroll
          </span>
        </div>

        <ul className="auth-aside__list">
          {TRANSIT_STOPS.map((stop) => (
            <li key={stop.id} className={stop.active ? 'is-active' : undefined}>
              <span className="auth-aside__node" aria-hidden="true">
                <span className="auth-aside__ico">
                  <Icon name={stop.icon} className="ico" aria-hidden="true" />
                </span>
              </span>
              <div className="auth-aside__stop-body">
                <div className="auth-aside__stop-head">
                  <strong>{stop.title}</strong>
                  <span className="auth-aside__stop-pill">{stop.metric}</span>
                </div>
                <span>{stop.copy}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="auth-aside__metrics" aria-label="Security highlights">
        <div>
          <span>Access model</span>
          <strong>Role-gated RBAC</strong>
        </div>
        <div>
          <span>Audit history</span>
          <strong>100% logged</strong>
        </div>
        <div>
          <span>Exports</span>
          <strong>PDF &amp; CSV ready</strong>
        </div>
      </div>

      <div className="auth-aside__foot">
        <span className="auth-aside__shield" aria-hidden="true">
          <Icon name="check" className="ico" aria-hidden="true" />
        </span>
        <span>Encrypted, role-gated session · Protected workspace access</span>
      </div>
    </aside>
  );
}
