"use client";

import { useState, useEffect } from "react";
import styles from "./AccessibilityToolbar.module.css";

const TEXT_SCALES = {
  normal: "100%",
  large: "114%",
  xlarge: "126%",
};

export default function AccessibilityToolbar() {
  const [open, setOpen] = useState(false);
  const [textSize, setTextSize] = useState("normal");
  const [highContrast, setHighContrast] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("rentmaaland_a11y") || "{}");
      if (saved.textSize && TEXT_SCALES[saved.textSize]) setTextSize(saved.textSize);
      if (typeof saved.highContrast === "boolean") setHighContrast(saved.highContrast);
      if (typeof saved.reducedMotion === "boolean") setReducedMotion(saved.reducedMotion);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = TEXT_SCALES[textSize] || "100%";

    if (highContrast) {
      root.setAttribute("data-contrast", "high");
    } else {
      root.removeAttribute("data-contrast");
    }

    if (reducedMotion) {
      root.setAttribute("data-motion", "reduced");
    } else {
      root.removeAttribute("data-motion");
    }

    try {
      localStorage.setItem(
        "rentmaaland_a11y",
        JSON.stringify({ textSize, highContrast, reducedMotion })
      );
    } catch {
      // ignore storage errors
    }
  }, [textSize, highContrast, reducedMotion]);

  const handleReset = () => {
    setTextSize("normal");
    setHighContrast(false);
    setReducedMotion(false);
  };

  return (
    <div className={styles.wrapper} role="region" aria-label="Accessibility controls">
      {open && (
        <div className={styles.panel} role="dialog" aria-label="Display and Accessibility Settings">
          <div className={styles.panelHeader}>
            <h2>Accessibility Options</h2>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={() => setOpen(false)}
              aria-label="Close accessibility menu"
            >
              ×
            </button>
          </div>

          <div className={styles.group}>
            <span className={styles.groupLabel}>Text Size</span>
            <div className={styles.sizeRow} role="group" aria-label="Choose text size">
              <button
                type="button"
                className={`${styles.optionBtn} ${textSize === "normal" ? styles.activeOption : ""}`}
                onClick={() => setTextSize("normal")}
                aria-pressed={textSize === "normal"}
              >
                A
              </button>
              <button
                type="button"
                className={`${styles.optionBtn} ${textSize === "large" ? styles.activeOption : ""}`}
                onClick={() => setTextSize("large")}
                aria-pressed={textSize === "large"}
              >
                A+
              </button>
              <button
                type="button"
                className={`${styles.optionBtn} ${textSize === "xlarge" ? styles.activeOption : ""}`}
                onClick={() => setTextSize("xlarge")}
                aria-pressed={textSize === "xlarge"}
              >
                A++
              </button>
            </div>
          </div>

          <div className={styles.group}>
            <button
              type="button"
              className={styles.switchBtn}
              onClick={() => setHighContrast((v) => !v)}
              aria-pressed={highContrast}
            >
              <span>High Contrast Mode</span>
              <span className={`${styles.pill} ${highContrast ? styles.pillOn : ""}`}>
                {highContrast ? "ON" : "OFF"}
              </span>
            </button>

            <button
              type="button"
              className={styles.switchBtn}
              onClick={() => setReducedMotion((v) => !v)}
              aria-pressed={reducedMotion}
            >
              <span>Reduce Animations</span>
              <span className={`${styles.pill} ${reducedMotion ? styles.pillOn : ""}`}>
                {reducedMotion ? "ON" : "OFF"}
              </span>
            </button>
          </div>

          <button type="button" className={styles.resetBtn} onClick={handleReset}>
            Reset to Default
          </button>
        </div>
      )}

      <button
        type="button"
        className={styles.toggleBtn}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Open accessibility settings (text size and high contrast)"
        title="Accessibility Settings"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="5" r="2" />
          <path d="M5 8h14" />
          <path d="M12 8v13" />
          <path d="m8 21 4-7 4 7" />
        </svg>
        <span className={styles.labelText}>Accessibility</span>
      </button>
    </div>
  );
}
