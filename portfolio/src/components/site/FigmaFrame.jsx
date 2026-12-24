"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./FlagshipCase.module.css";

export function FigmaFrame({
  src,
  alt,
  caption,
  figmaHref,
  width,
  height,
  priority = false,
  sizes = "(max-width: 760px) 100vw, 1100px",
  lang = "en",
}) {
  const fr = lang === "fr";
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const closeRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    const trigger = triggerRef.current;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [open]);

  return (
    <figure className={styles.frame}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.frameButton}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={fr ? `Agrandir : ${caption}` : `Enlarge: ${caption}`}
      >
        <Image src={src} alt={alt} width={width} height={height} priority={priority} sizes={sizes} unoptimized className={styles.frameImage} />
      </button>
      <figcaption className={styles.frameCaption}>
        <span>{caption}</span>
        <a href={figmaHref} target="_blank" rel="noopener noreferrer">{fr ? "Ouvrir le cadre Figma" : "Open Figma frame"} ↗</a>
      </figcaption>
      {open && createPortal(
        <div className={styles.lightbox} role="presentation" onClick={() => setOpen(false)}>
          <div
            className={styles.lightboxDialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.lightboxBar}>
              <p id={titleId}>{caption}</p>
              <div className={styles.lightboxActions}>
                <a href={figmaHref} target="_blank" rel="noopener noreferrer">{fr ? "Cadre Figma" : "Figma frame"} ↗</a>
                <button ref={closeRef} type="button" onClick={() => setOpen(false)}>{fr ? "Fermer" : "Close"}</button>
              </div>
            </div>
            <Image src={src} alt={alt} width={width} height={height} sizes="100vw" unoptimized className={styles.lightboxImage} />
          </div>
        </div>,
        document.body,
      )}
    </figure>
  );
}
