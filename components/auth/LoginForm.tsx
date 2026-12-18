'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { shakeElement } from '@/lib/shake';
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASS } from '@/lib/demo-credentials';
import { AuthTransitPanel } from './AuthTransitPanel';
import { LoginDemoBox } from './LoginDemoBox';
import {
  resolveSafeNext,
  submitLoginRequest,
  validateLoginInput,
  type LoginFieldErrors,
} from './login-helpers';

export interface LoginFormProps {
  nextPath?: string;
  /**
   * Server-computed via `await showsDefaultDemoCredentials()`: render the demo
   * block only when the well-known demo credentials are config-allowed and the
   * persisted demo admin row actually verifies that password (stale saved
   * passwords, missing rows, and read failures all hide the hint). Never
   * expose real configured credentials through this prop.
   */
  showDemoCredentials?: boolean;
  onSuccess?: (redirectTo: string) => void;
}

export function LoginForm({
  nextPath,
  showDemoCredentials = false,
  onSuccess,
}: LoginFormProps) {
  const cardRef = useRef<HTMLElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showResetHint, setShowResetHint] = useState(false);
  const [demoFilled, setDemoFilled] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUseDemo = () => {
    if (!showDemoCredentials) return;
    setEmail(DEMO_ADMIN_EMAIL);
    setPassword(DEMO_ADMIN_PASS);
    setDemoFilled(true);
    setFieldErrors({});
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setFormError(null);
    const errors = validateLoginInput(email, password);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      if (errors.email) {
        shakeElement(emailInputRef.current);
        emailInputRef.current?.focus();
      } else if (errors.password) {
        shakeElement(passwordInputRef.current);
        passwordInputRef.current?.focus();
      }
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    let redirected = false;

    try {
      const result = await submitLoginRequest(email, password);
      if (result.ok) {
        const target = resolveSafeNext(nextPath);
        if (onSuccess) {
          onSuccess(target);
        } else {
          window.location.assign(target);
          redirected = true;
        }
        return;
      }

      setFormError(result.error);
      shakeElement(cardRef.current);
      if (result.status === 401) {
        passwordInputRef.current?.focus();
      } else {
        emailInputRef.current?.focus();
      }
    } finally {
      if (!redirected) {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <section className="app auth-shell" aria-label="Grovia sign in">
      <header className="top auth-top">
        <Link className="brand" href="/">
          <span className="brand__dot" aria-hidden="true" />
          Grovia
        </Link>
        <div className="top__tools auth-top__tools">
          <Link className="pill-btn" href="/">
            <Icon name="chev-l" className="ico" aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </header>

      <div className="auth-stage">
        <div className="auth-layout">
          <AuthTransitPanel />

          <article className="card auth-card" ref={cardRef}>
            <div className="auth-card__head">
              <span className="landing-eyebrow auth-card__eyebrow">
                <Icon name="key" className="ico" aria-hidden="true" />
                Workspace access
              </span>
              <h1 className="auth-card__title">Sign in to Grovia</h1>
              <p className="auth-card__sub">
                Access your protected people directory, onboarding queue, and payroll workspace.
              </p>
            </div>

            {formError ? (
              <div className="auth-alert" id="login-form-error" role="alert" aria-live="assertive">
                {formError}
              </div>
            ) : null}

            <form className="auth-form" noValidate onSubmit={handleSubmit}>
              <div className="field">
                <label className="field__label" htmlFor="login-email">
                  Work email
                </label>
                <div className="field__control">
                  <span className="field__icon" aria-hidden="true">
                    <Icon name="mail" className="ico" aria-hidden="true" />
                  </span>
                  <input
                    id="login-email"
                    ref={emailInputRef}
                    className="field__input field__input--icon"
                    name="email"
                    type="email"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    enterKeyHint="next"
                    maxLength={255}
                    required
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setDemoFilled(false);
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }
                    }}
                    aria-invalid={!!fieldErrors.email}
                    aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                  />
                </div>
                <span className="field__error" id="login-email-error">
                  {fieldErrors.email ?? ''}
                </span>
              </div>

              <div className="field">
                <div className="field__label-row">
                  <label className="field__label" htmlFor="login-password">
                    Password
                  </label>
                  <button
                    type="button"
                    className="field__assist-link"
                    aria-expanded={showResetHint}
                    onClick={() => setShowResetHint((prev) => !prev)}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="field__control">
                  <span className="field__icon" aria-hidden="true">
                    <Icon name="key" className="ico" aria-hidden="true" />
                  </span>
                  <input
                    id="login-password"
                    ref={passwordInputRef}
                    className="field__input field__input--icon field__input--has-toggle"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    enterKeyHint="done"
                    maxLength={1000}
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setDemoFilled(false);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      }
                    }}
                    aria-invalid={!!fieldErrors.password}
                    aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                  />
                  <button
                    type="button"
                    className="field__toggle field__toggle--inline"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <span className="field__error" id="login-password-error">
                  {fieldErrors.password ?? ''}
                </span>
                {showResetHint ? (
                  <p className="auth-reset-note" role="status">
                    Contact your workspace administrator to issue a password reset link.
                  </p>
                ) : null}
              </div>

              <button className="dark-btn auth-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Signing in...' : 'Sign in'}
                <Icon name="chev-r" className="ico" aria-hidden="true" />
              </button>
            </form>

            {showDemoCredentials ? (
              <LoginDemoBox demoFilled={demoFilled} onUseDemo={handleUseDemo} />
            ) : null}

            <div className="auth-card__foot">
              <span>Need workspace access?</span>
              <Link className="auth-card__link" href="/#waitlist">
                Join the waitlist
              </Link>
            </div>

            <div className="auth-mobile-trust" aria-hidden="true">
              <span className="auth-mobile-trust__kicker">Included workspace modules</span>
              <div className="auth-mobile-trust__rail">
                <span>
                  <i className="transit-node transit-node--deep" />
                  Overview
                </span>
                <i className="auth-mobile-trust__wire" />
                <span>
                  <i className="transit-node transit-node--deep" />
                  People
                </span>
                <i className="auth-mobile-trust__wire" />
                <span>
                  <i className="transit-node transit-node--deep" />
                  Payroll
                </span>
              </div>
              <div className="auth-mobile-trust__meta">
                <span className="auth-mobile-trust__shield">
                  <Icon name="check" className="ico" aria-hidden="true" />
                </span>
                <span>Encrypted, role-gated session</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
