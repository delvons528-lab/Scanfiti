import { Reveal } from "@/components/marketing/Reveal";

const audiences = [
  "Patients",
  "Parents booking for children",
  "Radiographers and radiologists",
  "Diagnostic centers",
];

export function AudienceSection() {
  return (
    <section className="audience-section" aria-labelledby="audience-title">
      <div className="page-container audience-inner">
        <Reveal><h2 id="audience-title">Who it’s for</h2></Reveal>
        <Reveal className="audience-reveal"><ul className="audience-list">
          {audiences.map((audience) => <li key={audience}>{audience}</li>)}
        </ul></Reveal>
      </div>
    </section>
  );
}
