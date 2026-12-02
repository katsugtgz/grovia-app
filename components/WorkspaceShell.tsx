'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import type { AuthUser, Person, ViewType } from '@/lib/types';
import { normalizeView } from '@/lib/template-core';
import { $, isReducedMotion } from '@/lib/motion';
import { useEntranceTimeline } from '@/lib/use-entrance-timeline';
import { Header } from '@/components/Header';
import { OverviewView } from '@/components/views/OverviewView';
import { PeopleView } from '@/components/views/PeopleView';
import { PayrollView } from '@/components/views/PayrollView';
import { NotificationTray } from '@/components/ui/NotificationTray';
import { ToastNotification } from '@/components/ui/ToastNotification';
import { SettingsModal } from '@/components/modals/SettingsModal';
import { InviteModal } from '@/components/modals/InviteModal';
import { DemoBookingModal } from '@/components/modals/DemoBookingModal';

export interface WorkspaceShellProps {
  initialPeople: Person[];
  user: AuthUser;
  /**
   * Server-computed via `isRosterAdminSession(user)` (role + prod demo-admin
   * block). Optional so direct component usages keep working; falls back to
   * inferring from the roster it was given.
   */
  canManageRoster?: boolean;
}

export function WorkspaceShell({
  initialPeople,
  user,
  canManageRoster: canManageRosterProp,
}: WorkspaceShellProps) {
  const [currentView, setCurrentView] = useState<ViewType>('overview');
  const [people, setPeople] = useState<Person[]>(initialPeople);
  const [greetingName, setGreetingName] = useState('Person 05');
  const [workdayHours, setWorkdayHours] = useState(8);
  const [unreadNotifications, setUnreadNotifications] = useState(3);

  // Modals state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isTrayOpen, setIsTrayOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  const appRef = useRef<HTMLElement>(null);
  const requestedViewRef = useRef<ViewType>('overview');
  const transitionVersionRef = useRef(0);
  const stopMotionRef = useRef<(() => void) | null>(null);

  const stopViewTransition = useCallback(() => {
    transitionVersionRef.current += 1;
    stopMotionRef.current?.();
    stopMotionRef.current = null;
  }, []);

  // Initialize workspace overview rail state without blocking initial SSR paint
  useEntranceTimeline(appRef);

  // Load settings from localStorage and listen for demo modal events
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem('grovia-template:settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.name) setGreetingName(parsed.name);
        if (parsed.day) setWorkdayHours(parsed.day);
      }
    } catch {
      // Ignore localStorage errors
    }

    const handleOpenDemo = () => setIsDemoOpen(true);
    window.addEventListener('grovia:open-demo', handleOpenDemo);
    return () => window.removeEventListener('grovia:open-demo', handleOpenDemo);
  }, []);

  // Synchronize view state with window URL hash
  useEffect(() => {
    const handleHash = () => {
      const nextView = normalizeView(window.location.hash);
      stopViewTransition();
      requestedViewRef.current = nextView;
      setCurrentView(nextView);
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => {
      window.removeEventListener('hashchange', handleHash);
      stopViewTransition();
    };
  }, [stopViewTransition]);

  // View change handler with coordinated transitions and history sync
  const handleViewChange = useCallback(
    (newView: ViewType) => {
      if (newView === requestedViewRef.current) return;
      requestedViewRef.current = newView;
      stopViewTransition();
      const version = transitionVersionRef.current;

      const commitView = () => {
        setCurrentView(newView);
        const targetHash = newView === 'overview' ? '' : `#${newView}`;
        if (window.location.hash !== targetHash) {
          window.history.replaceState(
            null,
            '',
            targetHash || window.location.pathname + window.location.search
          );
        }
      };

      if (typeof window !== 'undefined' && window.scrollY > 0) {
        window.scrollTo({
          top: 0,
          behavior: isReducedMotion() ? 'auto' : 'smooth',
        });
      }

      const app = appRef.current;
      if (!app || newView === currentView || isReducedMotion()) {
        commitView();
        return;
      }

      // Exit transition for outgoing view
      const activePanel = app.querySelector(`.view[data-view-panel="${currentView}"]`);
      const exitEls = activePanel?.querySelectorAll('[data-card], .hello, .view__head');

      const tl = gsap.timeline({ paused: true });
      let entranceFrame: number | undefined;
      let entrance: gsap.Context | undefined;
      let exitReverted = false;
      const restoreExit = () => {
        if (exitReverted) return;
        exitReverted = true;
        tl.revert();
      };
      stopMotionRef.current = () => {
        if (entranceFrame !== undefined) cancelAnimationFrame(entranceFrame);
        entrance?.revert();
        restoreExit();
      };

      if (exitEls && exitEls.length) {
        tl.to(exitEls, {
          opacity: 0,
          y: -10,
          duration: $(0.22),
          ease: 'power2.in',
          stagger: $(0.02),
        });
      }

      tl.add(() => {
        if (version !== transitionVersionRef.current) return;
        commitView();

        entranceFrame = requestAnimationFrame(() => {
          if (version !== transitionVersionRef.current) return;
          restoreExit();
          const incomingPanel = app.querySelector(`.view[data-view-panel="${newView}"]`);
          if (!incomingPanel || isReducedMotion()) return;

          entrance = gsap.context(() => {
            const incomingCards = incomingPanel.querySelectorAll('[data-card]');
            const incomingHead = incomingPanel.querySelector('.hello, .view__head');

            if (incomingHead) {
              gsap.fromTo(
                incomingHead,
                { opacity: 0, y: 14 },
                { opacity: 1, y: 0, duration: $(0.5), ease: 'power3.out', clearProps: 'transform,opacity' }
              );
            }

            if (incomingCards.length) {
              gsap.fromTo(
                incomingCards,
                { opacity: 0, y: 34, scale: 0.985 },
                {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  duration: $(0.8),
                  ease: 'power3.out',
                  stagger: $(0.07),
                  clearProps: 'transform,opacity',
                }
              );
            }
          }, incomingPanel);
        });
      });
      tl.play();
    },
    [currentView, stopViewTransition]
  );

  const handleSaveSettings = (name: string, day: number) => {
    setGreetingName(name);
    setWorkdayHours(day);
  };

  const handleNewPerson = (newPerson: Person) => {
    setPeople((prev) => [newPerson, ...prev]);
  };

  // Server-computed permission wins (covers the blocked prod demo admin whose
  // session role is 'admin' but whose access is revoked); fall back to
  // inferring from the roster for direct component usage.
  const canManageRoster = canManageRosterProp ?? people.length > 0;

  const existingEmails = people.map((p) => (p.email || '').toLowerCase()).filter(Boolean);

  return (
    <section
      ref={appRef}
      className="app"
      id="app"
      data-view={currentView}
      aria-label="Grovia workspace"
    >
      <Header
        activeView={currentView}
        onViewChange={handleViewChange}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenNotifications={() => {
          const next = !isTrayOpen;
          setIsTrayOpen(next);
          if (!next) setUnreadNotifications(0);
        }}
        isNotificationsOpen={isTrayOpen}
        unreadNotificationsCount={unreadNotifications}
        user={user}
      />

      <OverviewView
        active={currentView === 'overview'}
        greetingName={greetingName}
        workdayHours={workdayHours}
        people={people}
        onOpenDemo={() => setIsDemoOpen(true)}
        onNavigateView={handleViewChange}
      />

      <PeopleView
        active={currentView === 'people'}
        people={people}
        onOpenInvite={canManageRoster ? () => setIsInviteOpen(true) : undefined}
      />

      <PayrollView
        active={currentView === 'payroll'}
        people={people}
      />

      <NotificationTray
        isOpen={isTrayOpen}
        onClose={() => {
          setIsTrayOpen(false);
          setUnreadNotifications(0);
        }}
        unreadCount={unreadNotifications}
        people={people}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        initialName={greetingName}
        initialDay={workdayHours}
        onSave={handleSaveSettings}
      />

      {canManageRoster && (
        <InviteModal
          isOpen={isInviteOpen}
          onClose={() => setIsInviteOpen(false)}
          existingEmails={existingEmails}
          onInvite={handleNewPerson}
        />
      )}

      <DemoBookingModal
        isOpen={isDemoOpen}
        onClose={() => setIsDemoOpen(false)}
      />

      <ToastNotification />
    </section>
  );
}
