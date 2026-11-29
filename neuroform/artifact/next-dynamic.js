// Stand-in for next/dynamic in the standalone (artifact) build: a lazy component in Suspense.
import { createElement, lazy, Suspense } from 'react';
export default function dynamic(loader) {
  const L = lazy(() => loader().then((m) => ({ default: m.default || m })));
  return function Dynamic(props) { return createElement(Suspense, { fallback: null }, createElement(L, props)); };
}
