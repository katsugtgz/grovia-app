import React from 'react';
import { Icon } from '@/components/ui/Icon';
import { LANDING_FEATURES } from './landing-data';

export function LandingFeatures() {
  return (
    <section id="features" className="landing-section" aria-labelledby="landing-features-title">
      <div className="landing-section__head" data-landing-reveal>
        <div className="landing-section__lead">
          <span className="landing-eyebrow">Built for lean people teams</span>
          <h2 className="landing-section__title" id="landing-features-title">
            Everything your workspace needs, mapped for clarity.
          </h2>
        </div>
        <p className="landing-section__sub">
          Replace scattered spreadsheets with dedicated modules for directory hygiene, onboarding
          checklists, workday pacing, and payroll sign-off.
        </p>
      </div>

      <div className="landing-transit-track" aria-hidden="true">
        <div className="landing-transit-track__stop">
          <span>01 Directory</span>
        </div>
        <div className="landing-transit-track__stop">
          <span>02 Onboarding</span>
        </div>
        <div className="landing-transit-track__stop">
          <span>03 Capacity</span>
        </div>
        <div className="landing-transit-track__stop">
          <span>04 Payroll</span>
        </div>
      </div>

      <div className="landing-bento">
        {LANDING_FEATURES.map((feature) => (
          <article key={feature.id} className="card landing-feature-card" data-landing-reveal>
            <div className="landing-feature-card__body">
              <div className="landing-feature-card__top">
                <div className="landing-ico-pill">
                  <Icon name={feature.icon} className="ico" aria-hidden="true" />
                </div>
              </div>
              <div>
                <h3 className="landing-feature-card__title">{feature.title}</h3>
                <p className="landing-feature-card__desc">{feature.description}</p>
              </div>
            </div>
            <div className="landing-feature-card__foot">
              <span className="landing-feature-card__tag">{feature.tag}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
