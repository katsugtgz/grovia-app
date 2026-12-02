import React from 'react';
import Link from 'next/link';

export function LandingFooter() {
  return (
    <footer className="landing-footer">
      <div className="landing-footer__brand">
        <Link className="brand" href="/">
          <span className="brand__dot" aria-hidden="true" />
          Grovia
        </Link>
        <p className="landing-footer__tagline">
          Calm people operations, onboarding, and payroll in one Bento workspace.
        </p>
      </div>

      <nav className="landing-footer__links" aria-label="Footer navigation">
        <a className="landing-footer__link" href="#features">
          Features
        </a>
        <a className="landing-footer__link" href="#pricing">
          Pricing
        </a>
        <a className="landing-footer__link" href="#waitlist">
          Waitlist
        </a>
        <Link className="landing-footer__link" href="/login">
          Sign in
        </Link>
        <Link className="landing-footer__link landing-footer__link--accent" href="/workspace" prefetch={false}>
          Workspace
        </Link>
      </nav>
    </footer>
  );
}
