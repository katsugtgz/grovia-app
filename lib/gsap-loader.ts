import type gsapType from 'gsap';

let gsapPromise: Promise<typeof gsapType> | null = null;
let loadedGsap: typeof gsapType | null = null;

export function getLoadedGsap(): typeof gsapType | null {
  return loadedGsap;
}

export function loadGsap(): Promise<typeof gsapType> {
  if (!gsapPromise) {
    gsapPromise = import('gsap').then((mod) => {
      loadedGsap = mod.default;
      return mod.default;
    });
  }
  return gsapPromise;
}
