'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { loadGsap } from '@/lib/gsap-loader';
import { $, isReducedMotion } from '@/lib/motion';
import { Icon } from '@/components/ui/Icon';
import { triggerToast } from '@/lib/toast';
import { TimeDialSvg } from './TimeDialSvg';

export interface TimeTrackerCardProps {
  initialSeconds?: number;
  workdayHours?: number;
  onOpenTimesheet?: () => void;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function TimeTrackerCard({
  initialSeconds = 20532,
  workdayHours = 8,
  onOpenTimesheet,
}: TimeTrackerCardProps) {
  const arcRef = useRef<SVGCircleElement>(null);
  const sweepRef = useRef<SVGGElement>(null);
  const clockRef = useRef<HTMLParagraphElement>(null);

  const [seconds, setSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [isAlarmActive, setIsAlarmActive] = useState(false);

  const totalTargetSeconds = workdayHours * 3600;

  const currentSeconds = Math.max(0, Math.floor(seconds));
  const hrs = String(Math.floor(currentSeconds / 3600)).padStart(2, '0');
  const mins = String(Math.floor((currentSeconds % 3600) / 60)).padStart(2, '0');
  const secs = String(currentSeconds % 60).padStart(2, '0');
  const goalPct = Math.min(100, Math.round((currentSeconds / totalTargetSeconds) * 100));

  // Update arc and sweep (avoid synchronous GSAP SVG layout reflow on initial mount)
  const updateDialVisuals = useCallback(
    (curSec: number, animate = true) => {
      const arc = arcRef.current;
      const sweep = sweepRef.current;
      if (!arc || !sweep) return;

      const progressOffset = 100 - Math.min(1, curSec / totalTargetSeconds) * 100;
      if (!animate || isReducedMotion()) {
        arc.style.strokeDashoffset = String(progressOffset);
        sweep.setAttribute('transform', `rotate(${(curSec % 60) * 6} 100 100)`);
        return;
      }

      void loadGsap().then((gsap) => {
        gsap.to(arc, {
          strokeDashoffset: progressOffset,
          duration: $(0.6),
          ease: 'power2.out',
          overwrite: 'auto',
        });
        gsap.to(sweep, {
          rotation: curSec * 6,
          svgOrigin: '100 100',
          duration: $(0.45),
          ease: 'back.out(2)',
          overwrite: 'auto',
        });
      });
    },
    [totalTargetSeconds]
  );

  useEffect(() => {
    if (!isRunning) return;
    updateDialVisuals(seconds, true);
  }, [seconds, isRunning, updateDialVisuals]);

  // Ticker for running timer
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  const handleToggle = () => {
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    setIsRunning(false);
    if (isReducedMotion()) {
      setSeconds(0);
      updateDialVisuals(0, false);
      return;
    }
    const targetObj = { val: seconds };
    const sweep = sweepRef.current;
    void loadGsap().then((gsap) => {
      gsap.to(targetObj, {
        val: 0,
        duration: $(0.9),
        ease: 'power3.inOut',
        onUpdate: () => {
          setSeconds(Math.floor(targetObj.val));
          updateDialVisuals(targetObj.val, false);
        },
        onComplete: () => {
          setSeconds(0);
          updateDialVisuals(0, false);
        },
      });

      if (sweep) {
        gsap.to(sweep, {
          rotation: 0,
          svgOrigin: '100 100',
          duration: $(0.9),
          ease: 'power3.inOut',
          overwrite: 'auto',
        });
      }
    });
  };

  const handleAlarm = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = !isAlarmActive;
    setIsAlarmActive(next);

    const btn = e.currentTarget;
    const icon = btn.querySelector('.ico');
    if (icon && !isReducedMotion()) {
      void loadGsap().then((gsap) => {
        gsap.fromTo(
          icon,
          { rotation: -18 },
          {
            rotation: 0,
            duration: 0.9,
            ease: 'elastic.out(1.2, 0.25)',
            transformOrigin: '50% 60%',
          }
        );
      });
    }

    triggerToast(next ? 'Break reminder set for 11:30' : 'Break reminder off');
  };

  const renderDigitCol = (digitChar: string) => {
    if (!isRunning) {
      return <span className="dg">{digitChar}</span>;
    }
    const d = parseInt(digitChar, 10) || 0;
    return (
      <span className="dg">
        <span
          className="dg__col"
          style={{ transform: `translateY(${-d * 10}%)` }}
        >
          {DIGITS.map((num) => (
            <span key={num}>{num}</span>
          ))}
        </span>
      </span>
    );
  };

  return (
    <article
      className={`card card--timer ${isRunning ? 'is-running' : ''}`}
      data-card
    >
      <header className="card__head">
        <h2 className="card__title">Time tracker</h2>
        <button
          className="icon-btn magnetic"
          type="button"
          aria-label="Open timesheet"
          onClick={() => {
            if (onOpenTimesheet) {
              onOpenTimesheet();
            } else {
              triggerToast(`Daily target: ${workdayHours}h workday`);
            }
          }}
        >
          <Icon name="arrow-ur" className="ico" aria-hidden="true" />
        </button>
      </header>

      <div className="dial" id="dial">
        <TimeDialSvg
          currentSeconds={currentSeconds}
          isRunning={isRunning}
          totalTargetSeconds={totalTargetSeconds}
          arcRef={arcRef}
          sweepRef={sweepRef}
        />

        <div className="dial__read">
          <p
            className="clock"
            id="clock"
            aria-label={`Tracked today ${hrs}:${mins}`}
            ref={clockRef}
          >
            {renderDigitCol(hrs[0])}
            {renderDigitCol(hrs[1])}
            <span className="clock__sep">:</span>
            {renderDigitCol(mins[0])}
            {renderDigitCol(mins[1])}
            <span className="clock__sec clock__sec--inline" id="clock-sec">
              :{renderDigitCol(secs[0])}
              {renderDigitCol(secs[1])}
            </span>
          </p>
          <p className="dial__cap">
            <span className="dial__dot" aria-hidden="true" />
            <span className="dial__state" id="timer-state">
              {isRunning ? 'Tracking' : 'Paused'}
            </span>
          </p>
          <span className="dial__goal">{goalPct}% of {workdayHours}h</span>
        </div>
      </div>

      <div className="timer__ctrls">
        <button
          className="ctrl-btn ctrl-btn--pill is-primary"
          type="button"
          id="timer-toggle"
          aria-label={isRunning ? 'Pause timer' : currentSeconds > 0 ? 'Resume timer' : 'Start timer'}
          aria-pressed={isRunning}
          onClick={handleToggle}
        >
          <Icon name="play" className="ico ico--play" aria-hidden="true" />
          <Icon name="pause" className="ico ico--pause" aria-hidden="true" />
          <span className="ctrl-btn__label">
            {isRunning ? 'Pause' : currentSeconds > 0 ? 'Resume' : 'Start'}
          </span>
        </button>

        <button
          className="ctrl-btn"
          type="button"
          id="timer-reset"
          aria-label="Reset today"
          title="Reset today"
          onClick={handleReset}
        >
          <Icon name="reset" className="ico" aria-hidden="true" />
        </button>

        <button
          className="ctrl-btn ctrl-btn--dark magnetic"
          type="button"
          id="alarm"
          aria-label="Set a break reminder"
          title="Set a break reminder"
          aria-pressed={isAlarmActive}
          onClick={handleAlarm}
        >
          <Icon name="alarm" className="ico ico--alarm" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
