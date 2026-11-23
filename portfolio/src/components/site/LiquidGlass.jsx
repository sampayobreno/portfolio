"use client";

import { useEffect, useState } from "react";

// The rounded rim bends the live backdrop in Chromium.
const BEZEL = 18;
const SCALE = 60;

function sdfRoundRect(x, y, w, h, r) {
  const qx = Math.abs(x - w / 2) - (w / 2 - r);
  const qy = Math.abs(y - h / 2) - (h / 2 - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function buildMap(w, h, r) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const image = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const pixelX = x + 0.5;
      const pixelY = y + 0.5;
      const depth = -sdfRoundRect(pixelX, pixelY, w, h, r);
      let dx = 0;
      let dy = 0;
      if (depth >= 0 && depth < BEZEL) {
        const nx = sdfRoundRect(pixelX + 1, pixelY, w, h, r) - sdfRoundRect(pixelX - 1, pixelY, w, h, r);
        const ny = sdfRoundRect(pixelX, pixelY + 1, w, h, r) - sdfRoundRect(pixelX, pixelY - 1, w, h, r);
        const length = Math.hypot(nx, ny) || 1;
        // The center stays clear as the rim pulls the nearby backdrop inward.
        const strength = (1 - depth / BEZEL) ** 2;
        dx = (-nx / length) * strength;
        dy = (-ny / length) * strength;
      }
      const i = (y * w + x) * 4;
      image.data[i] = 128 + dx * 127;
      image.data[i + 1] = 128 + dy * 127;
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return { href: canvas.toDataURL(), w, h };
}

export function useLiquidGlass(ref, id) {
  const [map, setMap] = useState(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const brands = navigator.userAgentData?.brands || [];
    const chromium = brands.some(({ brand }) => /Chromium|Google Chrome|Microsoft Edge/.test(brand));
    if (!chromium) return undefined;

    const canRefract = window.matchMedia("(width > 640px) and (prefers-reduced-transparency: no-preference)");
    let frame;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!canRefract.matches) {
          setMap(null);
          return;
        }
        const { width, height } = el.getBoundingClientRect();
        const w = Math.round(width);
        const h = Math.round(height);
        if (!w || !h) return;
        const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2);
        setMap(buildMap(w, h, radius));
      });
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    canRefract.addEventListener("change", update);
    return () => {
      observer.disconnect();
      canRefract.removeEventListener("change", update);
      cancelAnimationFrame(frame);
    };
  }, [ref, id]);

  const filter = map ? (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <filter id={id} x="0" y="0" width={map.w} height={map.h} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feImage href={map.href} x="0" y="0" width={map.w} height={map.h} preserveAspectRatio="none" result="map" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale={SCALE} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  ) : null;

  return filter;
}
