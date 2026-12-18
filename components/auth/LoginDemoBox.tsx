import React from 'react';
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASS } from '@/lib/demo-credentials';

export interface LoginDemoBoxProps {
  demoFilled: boolean;
  onUseDemo: () => void;
}

export function LoginDemoBox({ demoFilled, onUseDemo }: LoginDemoBoxProps) {
  return (
    <div className={`auth-demo${demoFilled ? ' is-filled' : ''}`}>
      <div className="auth-demo__row">
        <div className="auth-demo__title-txt">
          <span className="auth-demo__label">
            {demoFilled ? 'Credentials filled' : 'Demo account'}
          </span>
          <span className="auth-demo__hint">
            <span className="auth-demo__dot" aria-hidden="true" />
            Local sandbox
          </span>
        </div>
        <button type="button" className="pill-btn auth-demo__btn" onClick={onUseDemo}>
          {demoFilled ? 'Filled' : 'Use demo account'}
        </button>
      </div>
      <div className="auth-demo__creds">
        <div className="auth-demo__line">
          <span>Email</span>
          <code className="auth-demo__code">{DEMO_ADMIN_EMAIL}</code>
        </div>
        <div className="auth-demo__line">
          <span>Password</span>
          <code className="auth-demo__code">{DEMO_ADMIN_PASS}</code>
        </div>
      </div>
    </div>
  );
}
