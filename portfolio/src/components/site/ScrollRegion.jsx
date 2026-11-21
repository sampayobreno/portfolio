"use client";

import { useEffect, useRef, useState } from "react";

// True while the element's content is wider than its box, i.e. while it really scrolls sideways.
// The server render and the first client render say false, so nothing is focusable until it is measured.
export function useOverflowsX() {
  const ref = useRef(null);
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const measure = () => setOverflows(element.scrollWidth > element.clientWidth + 1);
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    // The content can change size without the box changing (web fonts, a wider image on small screens).
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, []);
  return [ref, overflows];
}

// A box whose content may be wider than the box. It is a keyboard-focusable, named scroll region only
// while it overflows (WCAG 2.1.1 needs the keyboard to reach it then); otherwise it is plain content and
// adds no tab stop. `label` is announced as the region name while it scrolls.
export function ScrollRegion({ as: Tag = "div", label, children, ...props }) {
  const [ref, overflows] = useOverflowsX();
  const region = overflows ? { tabIndex: 0, role: "region", "aria-label": label } : {};
  return <Tag ref={ref} {...props} {...region}>{children}</Tag>;
}
