import styles from "./staff.module.css";

function getViewerSrc(viewerBaseUrl: string | null, attachmentId: string): string | null {
  if (!viewerBaseUrl || !viewerBaseUrl.startsWith("/") || viewerBaseUrl.startsWith("//")) return null;

  try {
    const viewer = new URL(viewerBaseUrl, "https://scanfiti.invalid");
    if (viewer.origin !== "https://scanfiti.invalid") return null;
    viewer.searchParams.set("attachmentId", attachmentId);
    viewer.searchParams.set("fileApi", `/api/staff/attachments/${encodeURIComponent(attachmentId)}/file`);
    return `${viewer.pathname}${viewer.search}${viewer.hash}`;
  } catch {
    return null;
  }
}

export function OhifViewerFrame({ attachmentId, viewerBaseUrl }: { attachmentId: string; viewerBaseUrl: string | null }) {
  const src = getViewerSrc(viewerBaseUrl, attachmentId);

  if (!src) return <p className={styles.viewerPlaceholder}>OHIF viewer is not configured. Clean DICOM files remain available through the authenticated viewer endpoint.</p>;
  return <iframe className={styles.viewerFrame} src={src} title="OHIF DICOM viewer" sandbox="allow-scripts allow-same-origin allow-forms" referrerPolicy="no-referrer" loading="lazy" />;
}
