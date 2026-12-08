"use client";

import dynamic from "next/dynamic";

/** three.js is heavy: load it only in the browser and only when a 3D view is rendered. */
export const CarSceneLazy = dynamic(() => import("./CarScene"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-charcoal" aria-busy />,
});
