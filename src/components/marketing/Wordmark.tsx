import { Activity } from "lucide-react";

export function Wordmark() {
  return (
    <span className="wordmark">
      <span className="wordmark-icon" aria-hidden="true"><Activity size={19} strokeWidth={2.25} /></span>
      <span>scanfiti<span className="wordmark-period">.</span></span>
    </span>
  );
}
