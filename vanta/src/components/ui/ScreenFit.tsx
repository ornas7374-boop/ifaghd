'use client';
import { useEffect, useRef } from 'react';

/** Scales a 390×844 phone UI to fit its parent's width. */
export default function ScreenFit({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!; const parent = el.parentElement!;
    const ro = new ResizeObserver(() => { el.style.transform = `scale(${parent.clientWidth / 390})`; });
    ro.observe(parent);
    return () => ro.disconnect();
  }, []);
  return <div ref={ref} className={`absolute left-0 top-0 origin-top-left ${className}`} style={{ width: 390, height: 844 }}>{children}</div>;
}
