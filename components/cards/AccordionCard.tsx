'use client';

import React, { useRef, useState } from 'react';
import { loadGsap } from '@/lib/gsap-loader';
import { isReducedMotion } from '@/lib/motion';
import { Icon } from '@/components/ui/Icon';
import { triggerToast } from '@/lib/toast';

export interface AccordionSection {
  id: string;
  title: string;
  content: React.ReactNode;
}

export function AccordionCard() {
  const itemsRef = useRef<(HTMLElement | null)[]>([]);
  const [openIndex, setOpenIndex] = useState<number | null>(1); // Devices open by default

  const toggleItem = (index: number) => {
    const isCurrentlyOpen = openIndex === index;
    const nextIndex = isCurrentlyOpen ? null : index;

    // Record pre-toggle client rect tops
    const oldTops = itemsRef.current.map((el) => el?.getBoundingClientRect().top ?? 0);

    setOpenIndex(nextIndex);

    // FLIP delta compensation after state update
    requestAnimationFrame(() => {
      if (isReducedMotion()) return;

      const deltas = itemsRef.current.map((el, idx) => {
        if (!el) return 0;
        return oldTops[idx] - el.getBoundingClientRect().top;
      });
      const activeBodyChildren =
        nextIndex !== null ? itemsRef.current[nextIndex]?.querySelector('.acc__body')?.children : null;

      void loadGsap().then((gsap) => {
        itemsRef.current.forEach((el, idx) => {
          const deltaY = deltas[idx];
          if (el && deltaY !== 0) {
            gsap.fromTo(
              el,
              { y: deltaY },
              { y: 0, duration: 0.55, ease: 'power3.out', clearProps: 'transform' }
            );
          }
        });

        if (activeBodyChildren?.length) {
          gsap.fromTo(
            activeBodyChildren,
            { opacity: 0, y: -8 },
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              delay: 0.08,
              stagger: 0.05,
              ease: 'power3.out',
              clearProps: 'all',
            }
          );
        }
      });
    });
  };

  return (
    <article className="card card--acc" data-card>
      <header className="acc__card-head">
        <span className="acc__card-title">Demo Person 01</span>
        <span className="acc__card-sub">Profile details</span>
      </header>
      <div className="acc" id="acc">
        {/* Item 0: Pension plan */}
        <section
          className={`acc__item ${openIndex === 0 ? 'is-open' : ''}`}
          ref={(el) => {
            itemsRef.current[0] = el;
          }}
        >
          <h3>
            <button
              className="acc__head"
              type="button"
              aria-expanded={openIndex === 0}
              onClick={() => toggleItem(0)}
            >
              <span className="acc__lead">
                <span className="acc__ico" aria-hidden="true">
                  <Icon name="shield" className="ico" aria-hidden="true" />
                </span>
                <span>Pension plan</span>
              </span>
              <span className="acc__end">
                <span className="acc__meta">6% match</span>
                <Icon name="chev-d" className="ico acc__chev" aria-hidden="true" />
              </span>
            </button>
          </h3>
          <div className="acc__body" hidden={openIndex !== 0}>
            <p className="acc__line">
              <span>Employer match</span>
              <b>6%</b>
            </p>
            <p className="acc__line">
              <span>Balance</span>
              <b>$18,240</b>
            </p>
          </div>
        </section>

        {/* Item 1: Devices */}
        <section
          className={`acc__item ${openIndex === 1 ? 'is-open' : ''}`}
          ref={(el) => {
            itemsRef.current[1] = el;
          }}
        >
          <h3>
            <button
              className="acc__head"
              type="button"
              aria-expanded={openIndex === 1}
              onClick={() => toggleItem(1)}
            >
              <span className="acc__lead">
                <span className="acc__ico" aria-hidden="true">
                  <Icon name="laptop" className="ico" aria-hidden="true" />
                </span>
                <span>Devices</span>
              </span>
              <span className="acc__end">
                <span className="acc__meta">1 issued</span>
                <Icon name="chev-d" className="ico acc__chev" aria-hidden="true" />
              </span>
            </button>
          </h3>
          <div className="acc__body" hidden={openIndex !== 1}>
            <div className="device">
              <span className="device__img" aria-hidden="true">
                <Icon name="laptop" className="ico device__ico" aria-hidden="true" />
              </span>
              <span className="device__txt">
                <b>Studio laptop 14&quot;</b>
                <small>Issued Mar 2024 · AppleCare+</small>
              </span>
              <button
                className="icon-btn icon-btn--ghost"
                type="button"
                aria-label="Device options"
                onClick={() =>
                  triggerToast('Studio laptop 14" · Serial GRV-4410 · AppleCare+ active')
                }
              >
                <Icon name="dots-v" className="ico" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* Item 2: Compensation */}
        <section
          className={`acc__item ${openIndex === 2 ? 'is-open' : ''}`}
          ref={(el) => {
            itemsRef.current[2] = el;
          }}
        >
          <h3>
            <button
              className="acc__head"
              type="button"
              aria-expanded={openIndex === 2}
              onClick={() => toggleItem(2)}
            >
              <span className="acc__lead">
                <span className="acc__ico" aria-hidden="true">
                  <Icon name="doc" className="ico" aria-hidden="true" />
                </span>
                <span>Compensation</span>
              </span>
              <span className="acc__end">
                <span className="acc__meta">$66.2k</span>
                <Icon name="chev-d" className="ico acc__chev" aria-hidden="true" />
              </span>
            </button>
          </h3>
          <div className="acc__body" hidden={openIndex !== 2}>
            <p className="acc__line">
              <span>Sep gross (144h)</span>
              <b>$5,520</b>
            </p>
            <p className="acc__line">
              <span>Hourly rate</span>
              <b>$38/hr</b>
            </p>
          </div>
        </section>

        {/* Item 3: Benefits */}
        <section
          className={`acc__item ${openIndex === 3 ? 'is-open' : ''}`}
          ref={(el) => {
            itemsRef.current[3] = el;
          }}
        >
          <h3>
            <button
              className="acc__head"
              type="button"
              aria-expanded={openIndex === 3}
              onClick={() => toggleItem(3)}
            >
              <span className="acc__lead">
                <span className="acc__ico" aria-hidden="true">
                  <Icon name="check" className="ico" aria-hidden="true" />
                </span>
                <span>Benefits</span>
              </span>
              <span className="acc__end">
                <span className="acc__meta">Family</span>
                <Icon name="chev-d" className="ico acc__chev" aria-hidden="true" />
              </span>
            </button>
          </h3>
          <div className="acc__body" hidden={openIndex !== 3}>
            <p className="acc__line">
              <span>Health</span>
              <b>Family plan</b>
            </p>
            <p className="acc__line">
              <span>Learning budget</span>
              <b>$1,200</b>
            </p>
          </div>
        </section>

        {/* Item 4: Time off */}
        <section
          className={`acc__item ${openIndex === 4 ? 'is-open' : ''}`}
          ref={(el) => {
            itemsRef.current[4] = el;
          }}
        >
          <h3>
            <button
              className="acc__head"
              type="button"
              aria-expanded={openIndex === 4}
              onClick={() => toggleItem(4)}
            >
              <span className="acc__lead">
                <span className="acc__ico" aria-hidden="true">
                  <Icon name="alarm" className="ico" aria-hidden="true" />
                </span>
                <span>Time off</span>
              </span>
              <span className="acc__end">
                <span className="acc__meta">18 days</span>
                <Icon name="chev-d" className="ico acc__chev" aria-hidden="true" />
              </span>
            </button>
          </h3>
          <div className="acc__body" hidden={openIndex !== 4}>
            <p className="acc__line">
              <span>PTO remaining</span>
              <b>18 / 25 days</b>
            </p>
            <p className="acc__line">
              <span>Next holiday</span>
              <b>Oct 12</b>
            </p>
          </div>
        </section>
      </div>
    </article>
  );
}
