'use client';

import React, { useRef, useEffect, useState, useTransition } from 'react';
import gsap from 'gsap';
import { isReducedMotion } from '@/lib/motion';
import { Icon } from '@/components/ui/Icon';
import { triggerToast } from '@/lib/toast';
import type { RoiResponse } from '@/lib/types';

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
  const cardRef = useRef<HTMLElement>(null);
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

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const handlePointerEnter = () => {
      if (!isReducedMotion()) {
        gsap.to(card, { y: -3, duration: 0.45, ease: 'power3.out', overwrite: 'auto' });
      }
    };

    const handlePointerLeave = () => {
      if (!isReducedMotion()) {
        gsap.to(card, { y: 0, duration: 0.45, ease: 'power3.out', overwrite: 'auto', clearProps: 'transform' });
      }
    };

    card.addEventListener('pointerenter', handlePointerEnter);
    card.addEventListener('pointerleave', handlePointerLeave);
    return () => {
      card.removeEventListener('pointerenter', handlePointerEnter);
      card.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <article className="card card--roi" data-card ref={cardRef}>
      <div className="roi__layout">
        <form className="roi-form" onSubmit={handleSubmit}>
          <header className="roi__head">
            <div>
              <h2 className="card__title">Growth &amp; ROI Model</h2>
              <p className="roi__sub">
                Estimate annual revenue lift from faster hiring and onboarding ramp times.
              </p>
            </div>
            <span className="roi__badge">
              {roiData?.projectedRoiMultiple || '4.2x'} ROI
            </span>
          </header>

          <div className="roi__inputs">
            <div className="field">
              <label htmlFor="roi-traffic" className="field__label">
                Monthly Traffic
              </label>
              <input
                id="roi-traffic"
                type="number"
                className="field__input roi__input"
                value={traffic}
                min={100}
                max={10000000}
                onChange={(e) => {
                  const val = e.target.valueAsNumber;
                  if (!Number.isNaN(val) && Number.isFinite(val)) setTraffic(val);
                }}
              />
            </div>

            <div className="field">
              <label htmlFor="roi-conv" className="field__label">
                Conversion (%)
              </label>
              <input
                id="roi-conv"
                type="number"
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
            </div>

            <div className="field">
              <label htmlFor="roi-aov" className="field__label">
                Avg Order ($)
              </label>
              <input
                id="roi-aov"
                type="number"
                className="field__input roi__input"
                value={aov}
                min={1}
                max={100000}
                onChange={(e) => {
                  const val = e.target.valueAsNumber;
                  if (!Number.isNaN(val) && Number.isFinite(val)) setAov(val);
                }}
              />
            </div>
          </div>

          <div className="roi__actions">
            <button
              className="dark-btn magnetic roi__btn"
              type="submit"
              disabled={isLoading}
            >
              <Icon name="bolt" className="ico" aria-hidden="true" />
              <span>{isLoading ? 'Computing...' : 'Recalculate'}</span>
            </button>
            <button
              id="book-demo-btn"
              className="chip-btn roi__btn"
              type="button"
              onClick={() => {
                if (onOpenDemo) {
                  onOpenDemo();
                } else if (typeof window !== 'undefined') {
                  window.dispatchEvent(new CustomEvent('grovia:open-demo'));
                }
              }}
            >
              <span>Book a demo</span>
              <Icon name="chev-r" className="ico" aria-hidden="true" />
            </button>
          </div>
        </form>

        {roiData && (
          <div className="roi__summary" aria-live="polite">
            <div className="roi__summary-top">
              <span className="roi__summary-kicker">Projected Annual Gain</span>
              <span className="roi__summary-pill">
                {roiData.projectedConversionRate.toFixed(2)}% target conv.
              </span>
            </div>
            <p className="roi__gain">
              +${Math.round(roiData.incrementalAnnualGain).toLocaleString('en-US')}
              <span>/yr</span>
            </p>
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
