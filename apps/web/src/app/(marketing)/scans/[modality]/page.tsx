import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScanInformationPage } from "@/components/marketing/ScanInformationPage";
import { siteCopy } from "@/lib/copy";
import { scanDetails, type ScanId } from "@/lib/scans";

const scanNames: Record<ScanId, string> = {
  xray: "X-ray",
  ultrasound: "Ultrasound",
  ct: "CT",
  mri: "MRI",
};

function isScanId(value: string): value is ScanId {
  return Object.prototype.hasOwnProperty.call(scanDetails, value);
}

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(scanDetails).map((modality) => ({ modality }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ modality: string }>;
}): Promise<Metadata> {
  const { modality } = await params;
  if (!isScanId(modality)) return { title: "Scan information" };

  return {
    title: `${scanNames[modality]} information`,
    description: scanDetails[modality].overview,
    alternates: { canonical: `/scans/${modality}` },
  };
}

export default async function ScanInformationRoute({
  params,
}: {
  params: Promise<{ modality: string }>;
}) {
  const { modality } = await params;
  if (!isScanId(modality)) notFound();

  const scan = siteCopy.scans.items.find((item) => {
    if (item.name === "X-ray") return modality === "xray";
    return item.name.toLowerCase() === modality;
  });

  if (!scan) notFound();
  return <ScanInformationPage scanId={modality} scan={scan} />;
}
