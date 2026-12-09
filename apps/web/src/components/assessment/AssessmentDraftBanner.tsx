import styles from "./assessment.module.css";

export function AssessmentDraftBanner({ visible = true }: { visible?: boolean }) {
  if (!visible) return null;

  return (
    <div className={styles.previewNotice} role="note">
      Draft for testing. Clinical rules are awaiting radiologist review. Not for real patient use.
    </div>
  );
}
