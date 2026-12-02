import React from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';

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
            <span className="landing-hero__accent">one calm Bento workspace.</span>
          </h1>
          <p className="landing-hero__sub">
            Grovia gives growing operations teams a single place to invite teammates, coordinate
            Day-1 tasks, track weekly capacity, and sign off on payroll without switching tools.
          </p>
        </div>

        <div className="landing-hero__footer">
          <div className="landing-hero__ctas">
            <a className="dark-btn" href="#waitlist">
              Join waitlist
              <Icon name="chev-r" className="ico" aria-hidden="true" />
            </a>
            <Link className="landing-ghost-btn" href="/login">
              Sign in
            </Link>
          </div>

          <ul className="landing-hero__trust" aria-label="Platform highlights">
            <li>
              <Icon name="check" className="ico" aria-hidden="true" />
              Role-gated workspace
            </li>
            <li>
              <Icon name="check" className="ico" aria-hidden="true" />
              5-minute setup
            </li>
            <li>
              <Icon name="check" className="ico" aria-hidden="true" />
              Audit-ready exports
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
          <div className="card__head">
            <div>
              <span className="landing-preview__kicker">Live Bento system</span>
              <h2 className="card__title">Inside the Grovia workspace</h2>
            </div>
            <span className="landing-live-badge">
              <span className="landing-live-badge__dot" aria-hidden="true" />
              Protected access
            </span>
          </div>

          <div className="landing-mini-rail" aria-hidden="true">
            <div className="landing-mini-rail__meta">
              <span>Quarterly ops rhythm</span>
              <span>3 connected views</span>
            </div>
            <div className="landing-mini-rail__bars">
              <span className="landing-mini-rail__seg landing-mini-rail__seg--ink" style={{ flex: 24 }}>
                Directory
              </span>
              <span className="landing-mini-rail__seg landing-mini-rail__seg--honey" style={{ flex: 32 }}>
                Onboarding
              </span>
              <span className="landing-mini-rail__seg landing-mini-rail__seg--hatch" style={{ flex: 44 }}>
                Payroll &amp; Time
              </span>
            </div>
          </div>
        </div>

        <div className="landing-preview__grid">
          <div className="landing-stat-tile">
            <div className="landing-stat-tile__head">
              <span className="landing-stat-tile__label">
                <Icon name="user-plus" className="ico" aria-hidden="true" />
                Onboarding
              </span>
              <span className="landing-stat-tile__pill">Active</span>
            </div>
            <strong className="landing-stat-tile__value">4-step flow</strong>
            <span className="landing-stat-tile__note">Invites to Day-1 readiness</span>
          </div>

          <div className="landing-stat-tile">
            <div className="landing-stat-tile__head">
              <span className="landing-stat-tile__label">
                <Icon name="alarm" className="ico" aria-hidden="true" />
                Time tracking
              </span>
              <span className="landing-stat-tile__pill">6.6h avg</span>
            </div>
            <strong className="landing-stat-tile__value">Live dial</strong>
            <span className="landing-stat-tile__note">Weekly team focus summary</span>
          </div>

          <div className="landing-stat-tile">
            <div className="landing-stat-tile__head">
              <span className="landing-stat-tile__label">
                <Icon name="laptop" className="ico" aria-hidden="true" />
                Provisioning
              </span>
              <span className="landing-stat-tile__pill">Synced</span>
            </div>
            <strong className="landing-stat-tile__value">1 checklist</strong>
            <span className="landing-stat-tile__note">Hardware, access, orientation</span>
          </div>

          <div className="landing-stat-tile">
            <div className="landing-stat-tile__head">
              <span className="landing-stat-tile__label">
                <Icon name="check" className="ico" aria-hidden="true" />
                Payroll review
              </span>
              <span className="landing-stat-tile__pill">PDF ready</span>
            </div>
            <strong className="landing-stat-tile__value">Audit-ready</strong>
            <span className="landing-stat-tile__note">Role-gated workspace data</span>
          </div>
        </div>

        <div className="landing-preview__bar">
          <div className="landing-preview__modules">
            <span className="landing-preview__mod is-current">Overview</span>
            <span className="landing-preview__mod">People</span>
            <span className="landing-preview__mod">Payroll</span>
          </div>
          <Link className="landing-preview__link" href="/workspace" prefetch={false}>
            Open workspace
            <Icon name="arrow-ur" className="ico" aria-hidden="true" />
          </Link>
        </div>
      </aside>
    </section>
  );
}
