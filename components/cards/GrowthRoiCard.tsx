'use client';

import React, { useState, useTransition } from 'react';
import { Icon } from '@/components/ui/Icon';
import { triggerToast } from '@/lib/toast';
import type { RoiResponse } from '@/lib/types';
import { RoiSparkline } from './RoiSparkline';

const INITIAL_ROI: RoiResponse = {
  currentMonthlyRevenue: 106250,
  projectedMonthlyRevenue: 143437.5,
  projectedConversionRate: 3.375,
  incrementalMonthlyRevenue: 37187.5,
  incrementalAnnualGain: 446250,
  projectedRoiMultiple: '4.2x',
  monthlyTrajectory: [],
};

export interface GrowthRoiCardProps {
  onOpenDemo?: () => void;
}

export function GrowthRoiCard({ onOpenDemo }: GrowthRoiCardProps) {
  const [traffic, setTraffic] = useState<number>(50000);
  const [conversionRate, setConversionRate] = useState<number>(2.5);
  const [aov, setAov] = useState<number>(85);
  const [roiData, setRoiData] = useState<RoiResponse>(INITIAL_ROI);
  const [isLoading, setIsLoading] = useState(false);
  const [, startTransition] = useTransition();

  const fetchRoi = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/roi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          monthlyTraffic: traffic,
          conversionRate,
          averageOrderValue: aov,
        }),
      });
      if (res.ok) {
        const data: RoiResponse = await res.json();
        startTransition(() => {
          setRoiData(data);
        });
      }
    } catch {
      const currentRev = traffic * (conversionRate / 100) * aov;
      const projConv = conversionRate * 1.35;
      const projRev = traffic * (projConv / 100) * aov;
      const incrementalAnnualGain = (projRev - currentRev) * 12;
      setRoiData({
        currentMonthlyRevenue: currentRev,
        projectedMonthlyRevenue: projRev,
        projectedConversionRate: projConv,
        incrementalMonthlyRevenue: projRev - currentRev,
        incrementalAnnualGain,
        projectedRoiMultiple: '4.2x',
        monthlyTrajectory: [],
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchRoi();
    triggerToast('ROI model recalculated');
  };

  const handleReset = () => {
    setTraffic(50000);
    setConversionRate(2.5);
    setAov(85);
    setRoiData(INITIAL_ROI);
    triggerToast('Reset to Q3 baseline');
  };

  return (
    <article className="card card--roi" data-card>
      <div className="roi__layout">
        <form className="roi-form" onSubmit={handleSubmit}>
          <header className="roi__head">
            <div>
              <h2 className="card__title">Onboarding Ramp &amp; Output Model</h2>
              <p className="roi__sub">
                Forecast monthly capacity value unlocked across a 250-seat org rollout.
              </p>
            </div>
            <span className="roi__badge">
              1.35× ramp lift
            </span>
          </header>

          <div className="roi__assumptions" aria-label="Model assumptions">
            <span className="roi__assumption">
              <span className="roi__assumption-dot" aria-hidden="true" />
              35% faster Day-1 ramp
            </span>
            <span className="roi__assumption">
              <span className="roi__assumption-dot" aria-hidden="true" />
              +0.88 pts efficiency gain
            </span>
            <span className="roi__assumption">
              <span className="roi__assumption-dot" aria-hidden="true" />
              6-month runway forecast
            </span>
          </div>

          <div className="roi__inputs">
            <div className="field">
              <label htmlFor="roi-traffic" className="field__label">
                Monthly team hours
              </label>
              <div className="field__adorn">
                <input
                  id="roi-traffic"
                  type="text"
                  inputMode="numeric"
                  className="field__input roi__input"
                  value={traffic.toLocaleString('en-US')}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/[^\d]/g, '');
                    const val = Number(digits);
                    if (digits && Number.isFinite(val)) {
                      setTraffic(Math.min(10000000, Math.max(100, val)));
                    }
                  }}
                />
                <span className="field__suffix" aria-hidden="true">hrs</span>
              </div>
            </div>

            <div className="field">
              <label htmlFor="roi-conv" className="field__label">
                Baseline ramp gain
              </label>
              <div className="field__adorn">
                <input
                  id="roi-conv"
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  className="field__input roi__input"
                  value={conversionRate}
                  min={0.1}
                  max={100}
                  onChange={(e) => {
                    const val = e.target.valueAsNumber;
                    if (!Number.isNaN(val) && Number.isFinite(val)) setConversionRate(val);
                  }}
                />
                <span className="field__suffix" aria-hidden="true">%</span>
              </div>
            </div>

            <div className="field">
              <label htmlFor="roi-aov" className="field__label">
                Blended hourly rate
              </label>
              <div className="field__adorn">
                <input
                  id="roi-aov"
                  type="number"
                  inputMode="numeric"
                  className="field__input roi__input"
                  value={aov}
                  min={1}
                  max={100000}
                  onChange={(e) => {
                    const val = e.target.valueAsNumber;
                    if (!Number.isNaN(val) && Number.isFinite(val)) setAov(val);
                  }}
                />
                <span className="field__suffix" aria-hidden="true">$/hr</span>
              </div>
            </div>
          </div>

          <div className="roi__impact-row" aria-label="Estimated operational impact">
            <div className="roi__impact-item">
              <span>Monthly output lift</span>
              <strong>
                +${Math.round(roiData.incrementalMonthlyRevenue).toLocaleString('en-US')}
              </strong>
            </div>
            <div className="roi__impact-item">
              <span>Projected ramp gain</span>
              <strong>{roiData.projectedConversionRate.toFixed(2)}%</strong>
            </div>
            <div className="roi__impact-item">
              <span>Estimated payback</span>
              <strong>2.8 mo</strong>
            </div>
          </div>

          <div className="roi__actions">
            <div className="roi__btn-group">
              <button
                className="dark-btn magnetic roi__btn"
                type="submit"
                disabled={isLoading}
              >
                <Icon name="bolt" className="ico" aria-hidden="true" />
                <span>{isLoading ? 'Computing...' : 'Recalculate'}</span>
              </button>
              <button
                className="chip-btn roi__btn"
                type="button"
                onClick={handleReset}
              >
                <span>Reset baseline</span>
              </button>
            </div>
            <div className="roi__meta-links">
              <span className="roi__footnote">Live Q3 baseline · 1.35× lift</span>
              <span className="roi__meta-dot" aria-hidden="true">·</span>
              <button
                id="book-demo-btn"
                className="roi__inline-link"
                type="button"
                onClick={() => {
                  if (onOpenDemo) {
                    onOpenDemo();
                  } else if (typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('grovia:open-demo'));
                  }
                }}
              >
                Book a demo
                <Icon name="arrow-ur" className="ico" aria-hidden="true" />
              </button>
            </div>
          </div>
        </form>

        {roiData && (
          <div className="roi__summary" aria-live="polite">
            <div className="roi__summary-top">
              <span className="roi__summary-kicker">Projected Annual Gain</span>
              <span className="roi__summary-pill">
                +{Math.max(0, roiData.projectedConversionRate - conversionRate).toFixed(2)} pts lift
              </span>
            </div>
            <p className="roi__gain">
              +${Math.round(roiData.incrementalAnnualGain).toLocaleString('en-US')}
              <span>/yr</span>
            </p>
            <RoiSparkline
              currentMonthly={roiData.currentMonthlyRevenue}
              projectedMonthly={roiData.projectedMonthlyRevenue}
            />
            <dl className="roi__metrics">
              <div>
                <dt>Current monthly</dt>
                <dd>${Math.round(roiData.currentMonthlyRevenue).toLocaleString('en-US')}</dd>
              </div>
              <div>
                <dt>Projected monthly</dt>
                <dd>${Math.round(roiData.projectedMonthlyRevenue).toLocaleString('en-US')}</dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </article>
  );
}
