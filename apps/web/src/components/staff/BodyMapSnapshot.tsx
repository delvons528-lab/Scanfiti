import type { AssessmentInput } from "@scanfiti/shared";
import styles from "./staff.module.css";

type BodyMapSelection = AssessmentInput["bodyRegion"];
const regionPoint: Record<BodyMapSelection["region"], { x: number; y: number }> = {
  HEAD: { x: 120, y: 35 }, NECK: { x: 120, y: 78 }, CHEST: { x: 120, y: 116 },
  ABDOMEN: { x: 120, y: 158 }, PELVIS: { x: 120, y: 197 }, BACK: { x: 120, y: 150 },
  UPPER_LIMB: { x: 72, y: 147 }, LOWER_LIMB: { x: 108, y: 265 }, OTHER: { x: 120, y: 323 },
};

export function BodyMapSnapshot({ selection }: { selection: BodyMapSelection }) {
  const center = regionPoint[selection.region];
  const patientLeftOffset = selection.side === "LEFT" ? 16 : selection.side === "RIGHT" ? -16 : 0;
  const sideOffset = selection.view === "FRONT" ? patientLeftOffset : -patientLeftOffset;
  const x = center.x + sideOffset;
  const markers = selection.side === "BOTH" ? [x - 9, x + 9] : [x];
  return (
    <figure className={styles.bodyMapFigure}>
      <svg viewBox="0 0 240 350" role="img" aria-label={`${selection.view.toLowerCase()} body map selection: ${selection.region.replaceAll("_", " ")}, ${selection.subregion.replaceAll("_", " ")}, ${selection.side.toLowerCase()}`}>
        <g className={styles.bodySilhouette}>
          <circle cx="120" cy="35" r="22" /><path d="M108 59 L132 59 L137 77 L158 84 L174 125 L161 134 L151 108 L151 191 L137 204 L136 242 L150 306 L132 311 L119 258 L107 311 L89 306 L103 242 L102 204 L89 191 L89 108 L79 134 L65 125 L81 84 L103 77 Z" />
          <path d="M103 77 L88 82 M137 77 L152 82 M102 196 L138 196" />
        </g>
        <g aria-hidden="true">{markers.map((markerX, index) => <circle key={index} className={styles.bodyMapMarker} cx={markerX} cy={center.y} r="8" />)}</g>
        <text x="120" y="340" textAnchor="middle">{selection.view.toLowerCase()} view</text>
      </svg>
      <figcaption>{selection.region.replaceAll("_", " ")} / {selection.subregion.replaceAll("_", " ")} / {selection.side.toLowerCase()}</figcaption>
    </figure>
  );
}
