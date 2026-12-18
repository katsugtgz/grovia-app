'use client';

import React from 'react';

export interface TimeDialSvgProps {
  currentSeconds: number;
  isRunning: boolean;
  totalTargetSeconds: number;
  arcRef: React.RefObject<SVGCircleElement | null>;
  sweepRef: React.RefObject<SVGGElement | null>;
}

export function TimeDialSvg({
  currentSeconds,
  isRunning,
  totalTargetSeconds,
  arcRef,
  sweepRef,
}: TimeDialSvgProps) {
  const progressRatio = Math.min(1, currentSeconds / totalTargetSeconds);
  const progressOffset = 100 - progressRatio * 100;
  const tipAngle = progressRatio * Math.PI * 2 - Math.PI / 2;
  const tipCx = (100 + Math.cos(tipAngle) * 72).toFixed(2);
  const tipCy = (100 + Math.sin(tipAngle) * 72).toFixed(2);
  const currentSecMod = currentSeconds % 60;
  const sweepDeg = currentSecMod * 6;

  return (
    <svg className="dial__svg" viewBox="0 0 200 200" aria-hidden="true">
      <g className="dial__ticks" id="ticks">
        <circle
          className="dial__ticks-minor"
          cx="100"
          cy="100"
          r="91.5"
          strokeDasharray="1.35 8.2319"
          strokeDashoffset="0.675"
          transform="rotate(-90 100 100)"
        />
        <circle
          className="dial__ticks-major"
          cx="100"
          cy="100"
          r="90"
          strokeDasharray="1.8 45.3239"
          strokeDashoffset="0.9"
          transform="rotate(-90 100 100)"
        />
      </g>
      <circle className="dial__track" cx="100" cy="100" r="72" />
      <circle
        className="dial__arc"
        id="arc"
        ref={arcRef}
        cx="100"
        cy="100"
        r="72"
        pathLength={100}
        style={{ strokeDashoffset: progressOffset }}
      />
      <circle className="dial__tip-node" cx={tipCx} cy={tipCy} r="4.8" />
      <g
        className={`dial__sweep${isRunning ? ' is-live' : ''}`}
        id="sweep"
        ref={sweepRef}
        transform={`rotate(${sweepDeg} 100 100)`}
      >
        <circle cx="100" cy="11" r="2.2" />
      </g>
    </svg>
  );
}
