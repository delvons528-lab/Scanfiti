"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CircleDot, Plus } from "lucide-react";
import { siteCopy } from "@/lib/copy";
import { scanDetails, type ScanId } from "@/lib/scans";
import { Reveal, RevealGroup } from "@/components/marketing/Reveal";

const scanIdsByName: Record<(typeof siteCopy.scans.items)[number]["name"], ScanId> = {
  "X-ray": "xray",
  Ultrasound: "ultrasound",
  CT: "ct",
  MRI: "mri",
};

export function ScansSection() {
  const [isMobile, setIsMobile] = useState(false);
  const [openScanIds, setOpenScanIds] = useState<Set<ScanId>>(() => new Set());

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;

    const mobileQuery = window.matchMedia("(max-width: 700px)");
    const syncViewport = () => {
      setIsMobile(mobileQuery.matches);
      if (mobileQuery.matches) {
        setOpenScanIds((current) => {
          const firstOpen = current.values().next().value as ScanId | undefined;
          return firstOpen ? new Set([firstOpen]) : new Set();
        });
      }
    };

    syncViewport();
    mobileQuery.addEventListener("change", syncViewport);
    return () => mobileQuery.removeEventListener("change", syncViewport);
  }, []);

  function toggleScan(scanId: ScanId): void {
    setOpenScanIds((current) => {
      if (current.has(scanId)) {
        const nextOpenIds = new Set(current);
        nextOpenIds.delete(scanId);
        return nextOpenIds;
      }

      if (isMobile) return new Set([scanId]);

      const nextOpenIds = new Set(current);
      nextOpenIds.add(scanId);
      return nextOpenIds;
    });
  }

  return (
    <section className="section section-paper scans-section" id="scans" aria-labelledby="scans-title">
      <div className="page-container">
        <Reveal className="section-heading scans-heading">
          <div>
            <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />{siteCopy.scans.eyebrow}</p>
            <h2 id="scans-title">{siteCopy.scans.title}</h2>
          </div>
          <p className="section-intro">{siteCopy.scans.intro}</p>
        </Reveal>
        <RevealGroup className="scan-grid" itemClassName="scan-reveal">
          {siteCopy.scans.items.map((scan) => {
            const scanId = scanIdsByName[scan.name];
            const details = scanDetails[scanId];
            const isOpen = openScanIds.has(scanId);
            const panelId = `scan-details-${scanId}`;

            return (
              <article className="scan-card self-start" key={scan.name}>
                <h3 className="scan-card-heading">
                  <button
                    aria-controls={panelId}
                    aria-expanded={isOpen}
                    className="scan-card-toggle"
                    onClick={() => toggleScan(scanId)}
                    type="button"
                  >
                    <span className="scan-card-top"><span>{scan.mark} / MODALITY</span><Plus className="scan-toggle-icon" size={16} aria-hidden="true" /></span>
                    <span className="scan-card-title">{scan.name}</span>
                  </button>
                </h3>
                <p className="scan-good-for">{scan.goodFor}</p>
                <div className={`radiation-pill radiation-${scan.radiationTone}`}><CircleDot size={13} aria-hidden="true" />{scan.radiation}</div>
                <div className="scan-prep"><span>PREPARATION</span><p>{scan.prep}</p></div>
                <Link className="scan-more-link" href={`/scans/${scanId}`}>
                  More about {scan.name}<ArrowUpRight size={14} aria-hidden="true" />
                </Link>
                <div
                  aria-hidden={!isOpen}
                  aria-label={`${scan.name} details`}
                  className={`scan-details-grid grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                  id={panelId}
                  inert={!isOpen}
                  role="region"
                >
                  <div className="scan-details-clip">
                    <div className="scan-details-content">
                      <div className="scan-details-group">
                        <h4>Good for</h4>
                        <ul>{details.goodFor.map((item) => <li key={item}>{item}</li>)}</ul>
                      </div>
                      <div className="scan-details-group">
                        <h4>Typical time</h4>
                        <p>{details.typicalTime}</p>
                      </div>
                      <div className="scan-details-group">
                        <h4>May not suit</h4>
                        <ul>{details.mayNotSuit.map((item) => <li key={item}>{item}</li>)}</ul>
                      </div>
                      <a className="scan-assessment-link" href={details.assessmentHref}>Start assessment</a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </RevealGroup>
        <p className="scan-clinician-line"><span className="clinician-spark">✳</span>{siteCopy.scans.clinicianLine}</p>
      </div>
    </section>
  );
}
