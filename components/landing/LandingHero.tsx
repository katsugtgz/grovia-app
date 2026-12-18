import React from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';

const MICRO_DAYS = [
  { d: 'W', pct: '68%' },
  { d: 'T', pct: '82%' },
  { d: 'F', pct: '56%' },
  { d: 'S', pct: '24%', off: true },
  { d: 'S', pct: '18%', off: true },
  { d: 'M', pct: '90%' },
  { d: 'T', pct: '72%', today: true },
] as const;

export function LandingHero() {
  return (
    <section className="landing-hero" aria-labelledby="landing-hero-title">
      <article className="card landing-hero__copy" data-landing-reveal>
        <div className="landing-hero__stack">
          <span className="landing-eyebrow">
            <Icon name="bolt" className="ico" aria-hidden="true" />
            People ops, unified
          </span>
          <h1 className="landing-hero__title" id="landing-hero-title">
            Run your people directory, onboarding, and payroll in{' '}
            <span className="landing-hero__accent">one&nbsp;calm workspace.</span>
          </h1>
          <p className="landing-hero__sub">
            Grovia gives growing operations teams a single place to invite teammates, coordinate
            Day-1 tasks, track weekly capacity, and sign off on payroll without switching tools.
          </p>

          <div className="landing-hero__ctas">
            <a className="dark-btn" href="#waitlist">
              Join waitlist
              <Icon name="chev-r" className="ico" aria-hidden="true" />
            </a>
            <a className="landing-ghost-btn" href="#pricing">
              View pricing
            </a>
          </div>
        </div>

        <div className="landing-hero__footer">
          <dl className="landing-hero__stats" aria-label="Workspace overview metrics">
            <div>
              <dt>Org coverage</dt>
              <dd>10–250+ seats</dd>
            </div>
            <div>
              <dt>Payroll export</dt>
              <dd>PDF &amp; CSV</dd>
            </div>
            <div>
              <dt>Audit trail</dt>
              <dd>100% logged</dd>
            </div>
          </dl>

          <ul className="landing-hero__trust" aria-label="Platform highlights">
            <li>
              <Icon name="check" className="ico" aria-hidden="true" />
              Role-gated access
            </li>
            <li>
              <Icon name="check" className="ico" aria-hidden="true" />
              5-minute onboarding
            </li>
            <li>
              <Icon name="check" className="ico" aria-hidden="true" />
              Zero-spreadsheet close
            </li>
          </ul>
        </div>
      </article>

      <aside
        className="card landing-hero__preview"
        aria-label="Workspace overview highlights"
        data-landing-reveal
      >
        <div className="landing-preview__top">
          <div className="landing-preview__head">
            <div className="landing-preview__eyebrow-row">
              <span className="landing-preview__kicker">Live workspace preview</span>
              <span className="landing-live-badge">
                <span className="landing-live-badge__dot" aria-hidden="true" />
                Protected access
              </span>
            </div>
            <h2 className="card__title">Inside the Grovia workspace</h2>
          </div>

          <div className="landing-mini-rail" aria-hidden="true">
            <div className="landing-mini-rail__track">
              <span className="landing-mini-rail__stop is-active">
                <i className="transit-node" />
                Overview
              </span>
              <span className="landing-mini-rail__wire" />
              <span className="landing-mini-rail__stop">
                <i className="transit-node transit-node--deep" />
                People
              </span>
              <span className="landing-mini-rail__wire" />
              <span className="landing-mini-rail__stop">
                <i className="transit-node transit-node--deep" />
                Payroll
              </span>
            </div>
          </div>
        </div>

        <div className="landing-preview__grid">
          <div className="landing-stat-tile">
            <div className="landing-stat-tile__head">
              <span className="landing-stat-tile__label">
                <span className="landing-stat-tile__ico" aria-hidden="true">
                  <Icon name="user-plus" className="ico" aria-hidden="true" />
                </span>
                Onboarding
              </span>
              <span className="landing-stat-tile__pill">Active</span>
            </div>
            <strong className="landing-stat-tile__value">4-step flow</strong>
            <div className="landing-micro-steps-grid" aria-hidden="true">
              <div className="landing-micro-step is-done">
                <span className="landing-micro-step__node" />
                <span className="landing-micro-step__label">Offer</span>
              </div>
              <div className="landing-micro-step is-done">
                <span className="landing-micro-step__node" />
                <span className="landing-micro-step__label">Forms</span>
              </div>
              <div className="landing-micro-step is-now">
                <span className="landing-micro-step__node" />
                <span className="landing-micro-step__label">Gear</span>
              </div>
              <div className="landing-micro-step">
                <span className="landing-micro-step__node" />
                <span className="landing-micro-step__label">Day 1</span>
              </div>
            </div>
            <span className="landing-stat-tile__note">Invites to Day-1 readiness</span>
          </div>

          <div className="landing-stat-tile">
            <div className="landing-stat-tile__head">
              <span className="landing-stat-tile__label">
                <span className="landing-stat-tile__ico" aria-hidden="true">
                  <Icon name="alarm" className="ico" aria-hidden="true" />
                </span>
                Time tracking
              </span>
              <span className="landing-stat-tile__pill">+0.4h</span>
            </div>
            <strong className="landing-stat-tile__value">6.6h avg focus</strong>
            <div className="landing-micro-bars" aria-hidden="true">
              {MICRO_DAYS.map((item, idx) => (
                <span key={`mb-${idx}`} className="landing-micro-bar">
                  <span className="landing-micro-bar__track">
                    <i
                      className={
                        'today' in item && item.today
                          ? 'is-today'
                          : 'off' in item && item.off
                          ? 'is-off'
                          : undefined
                      }
                      style={{ height: item.pct }}
                    />
                  </span>
                  <small className={'today' in item && item.today ? 'is-today' : undefined}>
                    {item.d}
                  </small>
                </span>
              ))}
            </div>
            <span className="landing-stat-tile__note">Weekly team focus summary</span>
          </div>

          <div className="landing-stat-tile">
            <div className="landing-stat-tile__head">
              <span className="landing-stat-tile__label">
                <span className="landing-stat-tile__ico" aria-hidden="true">
                  <Icon name="laptop" className="ico" aria-hidden="true" />
                </span>
                Provisioning
              </span>
              <span className="landing-stat-tile__pill">75% done</span>
            </div>
            <strong className="landing-stat-tile__value">Day-1 checklist</strong>
            <div className="landing-micro-meter" aria-hidden="true">
              <i style={{ width: '75%' }} />
            </div>
            <span className="landing-stat-tile__note">Hardware, access, orientation</span>
          </div>

          <div className="landing-stat-tile">
            <div className="landing-stat-tile__head">
              <span className="landing-stat-tile__label">
                <span className="landing-stat-tile__ico" aria-hidden="true">
                  <Icon name="check" className="ico" aria-hidden="true" />
                </span>
                Payroll review
              </span>
              <span className="landing-stat-tile__pill">PDF ready</span>
            </div>
            <strong className="landing-stat-tile__value">Audit-ready</strong>
            <div className="landing-micro-split" aria-hidden="true">
              <i className="is-work" style={{ flex: 88 }} />
              <i className="is-ot" style={{ flex: 2 }} />
              <i className="is-leave" style={{ flex: 10 }} />
            </div>
            <span className="landing-stat-tile__note landing-micro-legend">
              <span className="landing-micro-legend__item">
                <i className="is-work" aria-hidden="true" />
                Work 88%
              </span>
              <span className="landing-micro-legend__item">
                <i className="is-ot" aria-hidden="true" />
                OT 2%
              </span>
              <span className="landing-micro-legend__item">
                <i className="is-leave" aria-hidden="true" />
                Leave 10%
              </span>
            </span>
          </div>
        </div>

        <div className="landing-preview__bar">
          <div className="landing-preview__status">
            <i className="transit-node" aria-hidden="true" />
            <span>Interactive preview · 3 connected modules</span>
          </div>
          <Link className="landing-preview__link" href="/workspace" prefetch={false}>
            Explore demo
            <Icon name="arrow-ur" className="ico" aria-hidden="true" />
          </Link>
        </div>
      </aside>
    </section>
  );
}
