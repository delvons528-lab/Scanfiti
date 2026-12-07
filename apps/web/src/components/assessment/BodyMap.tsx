"use client";

import type { BodyRegion, BodySide, BodyView } from "@scanfiti/shared";
import styles from "./assessment.module.css";

interface BodyMapProps {
  view: BodyView;
  selectedRegion?: BodyRegion;
  selectedSide?: BodySide;
  onViewChange(view: "FRONT" | "BACK"): void;
  onSelect(region: BodyRegion, side: BodySide, view: "FRONT" | "BACK"): void;
}

const targets = {
  FRONT: [
    { region: "HEAD", side: "MIDLINE", label: "Head", x: 120, y: 54 },
    { region: "NECK", side: "MIDLINE", label: "Neck", x: 120, y: 107 },
    { region: "CHEST", side: "MIDLINE", label: "Chest", x: 120, y: 157 },
    { region: "ABDOMEN", side: "MIDLINE", label: "Abdomen", x: 120, y: 211 },
    { region: "PELVIS", side: "MIDLINE", label: "Pelvis", x: 120, y: 267 },
    { region: "UPPER_LIMB", side: "LEFT", label: "Left upper limb", x: 52, y: 177 },
    { region: "UPPER_LIMB", side: "RIGHT", label: "Right upper limb", x: 188, y: 177 },
    { region: "LOWER_LIMB", side: "LEFT", label: "Left lower limb", x: 91, y: 372 },
    { region: "LOWER_LIMB", side: "RIGHT", label: "Right lower limb", x: 149, y: 372 },
  ],
  BACK: [
    { region: "HEAD", side: "MIDLINE", label: "Back of head", x: 120, y: 54 },
    { region: "NECK", side: "MIDLINE", label: "Back of neck", x: 120, y: 107 },
    { region: "BACK", side: "MIDLINE", label: "Back and spine", x: 120, y: 196 },
    { region: "UPPER_LIMB", side: "LEFT", label: "Left upper limb", x: 52, y: 177 },
    { region: "UPPER_LIMB", side: "RIGHT", label: "Right upper limb", x: 188, y: 177 },
    { region: "LOWER_LIMB", side: "LEFT", label: "Left lower limb", x: 91, y: 372 },
    { region: "LOWER_LIMB", side: "RIGHT", label: "Right lower limb", x: 149, y: 372 },
  ],
} as const;

export function BodyMap({ view, selectedRegion, selectedSide, onViewChange, onSelect }: BodyMapProps) {
  const activeView = view === "BACK" ? "BACK" : "FRONT";
  return (
    <div className={styles.bodyMap}>
      <div className={styles.bodyMapTabs} role="group" aria-label="Choose body view">
        <button type="button" aria-pressed={activeView === "FRONT"} onClick={() => onViewChange("FRONT")}>Front</button>
        <button type="button" aria-pressed={activeView === "BACK"} onClick={() => onViewChange("BACK")}>Back</button>
      </div>
      <svg viewBox="0 0 240 440" className={styles.bodyMapSvg} role="group" aria-label={`${activeView.toLowerCase()} body map`}>
        <path
          className={styles.bodySilhouette}
          d="M120 22c-18 0-29 13-29 31 0 15 8 27 19 31l-3 18c-20 4-36 12-46 25l-19 43c-5 11 1 21 11 24 8 2 15-3 18-10l13-29 7 39-13 59c-2 9 3 16 11 18l-8 109c-1 13 6 21 15 21 10 0 15-8 16-19l8-84 8 84c1 11 6 19 16 19 9 0 16-8 15-21l-8-109c8-2 13-9 11-18l-13-59 7-39 13 29c3 7 10 12 18 10 10-3 16-13 11-24l-19-43c-10-13-26-21-46-25l-3-18c11-4 19-16 19-31 0-18-11-31-29-31Z"
        />
        {targets[activeView].map((target) => {
          const isSelected = selectedRegion === target.region && selectedSide === target.side;
          return (
            <g
              key={`${target.region}-${target.side}`}
              className={`${styles.bodyMapTarget} ${isSelected ? styles.bodyMapTargetSelected : ""}`}
              role="button"
              tabIndex={0}
              aria-label={`Select ${target.label}`}
              aria-pressed={isSelected}
              onClick={() => onSelect(target.region, target.side, activeView)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(target.region, target.side, activeView);
                }
              }}
            >
              <circle cx={target.x} cy={target.y} r="24" />
              <text x={target.x} y={target.y + 4} textAnchor="middle" aria-hidden="true">{target.label.split(" ")[0]}</text>
            </g>
          );
        })}
      </svg>
      <p className={styles.bodyMapNote}>Illustration only; use the list if it is easier.</p>
    </div>
  );
}
