'use client';

import React, { useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { shakeElement } from '@/lib/shake';
import {
  submitWaitlistRequest,
  validateWaitlistInput,
  type WaitlistFieldErrors,
  type WaitlistFormValues,
} from './landing-data';
import { WaitlistFields } from './WaitlistFields';

export interface WaitlistFormProps {
  teamSize?: string;
  onTeamSizeChange?: (nextSize: string) => void;
}

interface WaitlistConfirmation {
  position: number;
  message: string;
  email: string;
}

export function WaitlistForm({ teamSize: controlledTeamSize, onTeamSizeChange }: WaitlistFormProps) {
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const companyRef = useRef<HTMLInputElement>(null);
  const useCaseRef = useRef<HTMLTextAreaElement>(null);

  const [values, setValues] = useState<WaitlistFormValues>({
    name: '',
    email: '',
    company: '',
    teamSize: '11-50',
    useCase: '',
  });
  const [fieldErrors, setFieldErrors] = useState<WaitlistFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<WaitlistConfirmation | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeValues: WaitlistFormValues = {
    ...values,
    teamSize: controlledTeamSize ?? values.teamSize,
  };

  const handleFieldChange = (field: keyof WaitlistFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (field === 'teamSize') {
      onTeamSizeChange?.(value);
      return;
    }
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const focusFirstInvalid = (errors: WaitlistFieldErrors) => {
    const targets: Array<[keyof WaitlistFieldErrors, HTMLElement | null]> = [
      ['name', nameRef.current],
      ['email', emailRef.current],
      ['company', companyRef.current],
      ['useCase', useCaseRef.current],
    ];
    const first = targets.find(([key]) => Boolean(errors[key]));
    if (!first) return;
    shakeElement(first[1]);
    first[1]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setFormError(null);
    const validationErrors = validateWaitlistInput(activeValues);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      focusFirstInvalid(validationErrors);
      return;
    }

    const submittedSnapshot = { ...activeValues };
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const result = await submitWaitlistRequest(submittedSnapshot);
      if (result.ok) {
        setConfirmation({
          position: result.position,
          message: result.message,
          email: submittedSnapshot.email.trim().toLowerCase(),
        });
        setValues((prev) => ({
          ...prev,
          name: prev.name === submittedSnapshot.name ? '' : prev.name,
          email: prev.email === submittedSnapshot.email ? '' : prev.email,
          company: prev.company === submittedSnapshot.company ? '' : prev.company,
          useCase: prev.useCase === submittedSnapshot.useCase ? '' : prev.useCase,
        }));
        return;
      }

      if (result.duplicate) {
        setFieldErrors({ email: result.error });
        shakeElement(emailRef.current);
        emailRef.current?.focus();
        return;
      }
      setFormError(result.error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="waitlist" className="landing-waitlist" aria-labelledby="waitlist-title">
      <article className="card landing-waitlist__info" data-landing-reveal>
        <div className="landing-waitlist__lead">
          <span className="landing-eyebrow">
            <Icon name="mail" className="ico" aria-hidden="true" />
            Early access waitlist
          </span>
          <h2 className="landing-section__title" id="waitlist-title">
            Reserve your team&apos;s spot on Grovia.
          </h2>
          <p className="landing-section__sub">
            Tell us about your team size and workflow goals. You will receive an immediate queue
            position and priority onboarding invite as cohorts open.
          </p>
        </div>

        <ul className="landing-tier__list">
          <li className="landing-tier__item">
            <span className="landing-tier__check" aria-hidden="true">
              <Icon name="check" className="ico" aria-hidden="true" />
            </span>
            <span>Instant waitlist queue confirmation</span>
          </li>
          <li className="landing-tier__item">
            <span className="landing-tier__check" aria-hidden="true">
              <Icon name="check" className="ico" aria-hidden="true" />
            </span>
            <span>Zero setup fees during early access</span>
          </li>
          <li className="landing-tier__item">
            <span className="landing-tier__check" aria-hidden="true">
              <Icon name="check" className="ico" aria-hidden="true" />
            </span>
            <span>Direct rollout guidance for teams of 10+</span>
          </li>
        </ul>

        <ol className="landing-waitlist__steps" aria-label="Onboarding rollout timeline">
          <li className="is-active">
            <span className="landing-waitlist__step-num">01</span>
            <span>Reserve</span>
          </li>
          <li className="landing-waitlist__step-wire" aria-hidden="true" />
          <li>
            <span className="landing-waitlist__step-num">02</span>
            <span>Cohort invite</span>
          </li>
          <li className="landing-waitlist__step-wire" aria-hidden="true" />
          <li>
            <span className="landing-waitlist__step-num">03</span>
            <span>Assisted setup</span>
          </li>
        </ol>

        <div className="landing-waitlist__footnote">
          <span className="landing-waitlist__cohort">Next cohort opening</span>
          <p>Rolling weekly invitations prioritized by team workflow readiness.</p>
        </div>
      </article>

      <article className="card landing-waitlist__card" data-landing-reveal>
        {confirmation ? (
          <div className="landing-status" role="status" aria-live="polite">
            <span className="landing-status__badge">Queue position #{confirmation.position}</span>
            <h3 className="landing-feature-card__title">{confirmation.message}</h3>
            <p className="landing-feature-card__desc">
              We reserved spot <strong>#{confirmation.position}</strong> for{' '}
              <strong>{confirmation.email}</strong>.
            </p>
            <div>
              <button
                type="button"
                className="pill-btn"
                onClick={() => setConfirmation(null)}
              >
                Register another teammate
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="landing-waitlist__form-head">
              <h3 className="landing-feature-card__title">Request workspace access</h3>
              <p className="landing-feature-card__desc">
                Team size updates automatically when you select a plan above.
              </p>
            </div>
            <WaitlistFields
              values={activeValues}
              fieldErrors={fieldErrors}
              formError={formError}
              isSubmitting={isSubmitting}
              nameRef={nameRef}
              emailRef={emailRef}
              companyRef={companyRef}
              useCaseRef={useCaseRef}
              onFieldChange={handleFieldChange}
              onSubmit={handleSubmit}
            />
          </>
        )}
      </article>
    </section>
  );
}
