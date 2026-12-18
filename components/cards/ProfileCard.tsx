'use client';

import React, { useRef, useEffect } from 'react';
import Image from 'next/image';
import { loadGsap } from '@/lib/gsap-loader';
import { isReducedMotion } from '@/lib/motion';
import { DemoAvatarSvg } from './DemoAvatarSvg';

export interface ProfileCardProps {
  name?: string;
  role?: string;
  compensation?: string;
  avatarSrc?: string;
}

const DEFAULT_DEMO_AVATAR = './photos/grovia/demo-avatar.svg';

export function ProfileCard({
  name = 'Demo Person 01',
  role = 'Product Designer',
  compensation = '$5,520',
  avatarSrc = DEFAULT_DEMO_AVATAR,
}: ProfileCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const isDefaultDemoAvatar =
    avatarSrc === DEFAULT_DEMO_AVATAR || avatarSrc === '/photos/grovia/demo-avatar.svg';

  useEffect(() => {
    const card = cardRef.current;
    const img = imgWrapRef.current;
    const meta = metaRef.current;
    if (!card || !img || !meta) return;

    if (
      typeof window === 'undefined' ||
      window.matchMedia('(pointer: coarse)').matches ||
      isReducedMotion()
    ) {
      return;
    }

    let quickImgX: ((val: number) => void) | null = null;
    let quickImgY: ((val: number) => void) | null = null;
    let quickMetaX: ((val: number) => void) | null = null;
    let quickMetaY: ((val: number) => void) | null = null;
    let loading = false;

    const ensureQuick = () => {
      if (quickImgX || loading) return;
      loading = true;
      void loadGsap().then((gsap) => {
        quickImgX = gsap.quickTo(img, 'x', { duration: 0.8, ease: 'power3.out' });
        quickImgY = gsap.quickTo(img, 'y', { duration: 0.8, ease: 'power3.out' });
        quickMetaX = gsap.quickTo(meta, 'x', { duration: 0.8, ease: 'power3.out' });
        quickMetaY = gsap.quickTo(meta, 'y', { duration: 0.8, ease: 'power3.out' });
      });
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (isReducedMotion()) return;
      ensureQuick();
      const rect = card.getBoundingClientRect();
      const normX = (e.clientX - rect.left) / rect.width - 0.5;
      const normY = (e.clientY - rect.top) / rect.height - 0.5;
      quickImgX?.(normX * -14);
      quickImgY?.(normY * -14);
      quickMetaX?.(normX * 6);
      quickMetaY?.(normY * 4);
    };

    const handlePointerLeave = () => {
      quickImgX?.(0);
      quickImgY?.(0);
      quickMetaX?.(0);
      quickMetaY?.(0);
    };

    card.addEventListener('pointermove', handlePointerMove);
    card.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      card.removeEventListener('pointermove', handlePointerMove);
      card.removeEventListener('pointerleave', handlePointerLeave);
      quickImgX?.(0);
      quickImgY?.(0);
      quickMetaX?.(0);
      quickMetaY?.(0);
    };
  }, []);

  return (
    <article className="card card--profile" data-card data-tilt ref={cardRef}>
      <div className="profile__head" aria-hidden="true">
        <span className="profile__badge">
          <span className="profile__badge-dot" />
          Active · Design
        </span>
        <span className="profile__tag">Spotlight</span>
      </div>
      <div className="portrait portrait--medallion" data-initials="MO">
        <div className="portrait__ring" ref={imgWrapRef}>
          {isDefaultDemoAvatar ? (
            <DemoAvatarSvg className="portrait__img" />
          ) : (
            <Image
              className="portrait__img"
              src={avatarSrc.startsWith('./') ? avatarSrc.slice(1) : avatarSrc}
              alt="Fictional demo avatar illustration"
              width={240}
              height={285}
              priority
              fetchPriority="high"
              unoptimized
              data-fallback=""
            />
          )}
        </div>
      </div>
      <div className="profile__meta" ref={metaRef}>
        <div>
          <h2 className="profile__name">{name}</h2>
          <p className="profile__role">{role}</p>
        </div>
        <span className="glass-chip" data-count="5520" data-prefix="$">
          {compensation}
          <small className="glass-chip__unit">/mo</small>
        </span>
      </div>
    </article>
  );
}
