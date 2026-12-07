import Image from "next/image";

export function Wordmark() {
  return (
    <span className="wordmark">
      <Image
        className="wordmark-image"
        src="/scanfiti-logo.png"
        width={954}
        height={301}
        alt=""
        aria-hidden="true"
      />
    </span>
  );
}
