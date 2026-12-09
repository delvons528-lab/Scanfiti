import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

if (typeof globalThis.IntersectionObserver === "undefined") {
  globalThis.IntersectionObserver = class implements IntersectionObserver {
    readonly root = null;
    readonly rootMargin: string;
    readonly thresholds: readonly number[];

    constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
      void callback;
      this.rootMargin = options?.rootMargin ?? "0px";
      this.thresholds = Array.isArray(options?.threshold) ? options.threshold : [options?.threshold ?? 0];
    }

    observe(target: Element): void { void target; }
    unobserve(target: Element): void { void target; }
    disconnect(): void {}
    takeRecords(): IntersectionObserverEntry[] { return []; }
  };
}

afterEach(() => cleanup());
