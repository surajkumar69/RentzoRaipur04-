import { Bike, CreditCard, FileText, IdCard, ShieldCheck } from "lucide-react";
import type { RequiredDocument } from "@/lib/types";

function DocIcon({ iconKey }: { iconKey: RequiredDocument["iconKey"] }) {
  const cls = "h-7 w-7 text-[#f2d27d]";
  switch (iconKey) {
    case "licence":
      return <CreditCard className={cls} aria-hidden="true" />;
    case "id":
      return <IdCard className={cls} aria-hidden="true" />;
    case "bike":
      return <Bike className={cls} aria-hidden="true" />;
    case "shield":
      return <ShieldCheck className={cls} aria-hidden="true" />;
    default:
      return <FileText className={cls} aria-hidden="true" />;
  }
}

export function DocumentsSection({
  documents,
  compactHeading = false,
}: {
  documents: RequiredDocument[];
  compactHeading?: boolean;
}) {
  return (
    <section aria-labelledby="documents-required-heading" className="space-y-8">
      <div className={compactHeading ? "text-center" : "mx-auto max-w-2xl text-center"}>
        <p
          className="text-xs font-bold uppercase tracking-[0.26em] text-[#d9ad45]"
          style={{ fontFamily: "var(--font-accent)" }}
        >
          Pickup Verification
        </p>
        <h2
          id="documents-required-heading"
          className="mt-2 text-3xl font-bold tracking-tight text-gold-gradient sm:text-4xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Documents Required
        </h2>
        <p className="mt-3 text-sm text-[#cfcfcf] sm:text-base">
          Please keep the following original items ready at the time of agreement and vehicle handover.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {documents.map((doc, idx) => (
          <article key={doc.id} className="luxury-card flex flex-col p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d9ad45]/40 bg-gradient-to-br from-[#d9ad45]/20 to-[#080808]">
                <DocIcon iconKey={doc.iconKey} />
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#d9ad45]/60 bg-[#d9ad45]/15 px-3 py-1 text-[0.7rem] font-extrabold uppercase tracking-[0.12em] text-[#f2d27d]">
                <span aria-hidden="true">●</span>
                {doc.requiredLabel || "REQUIRED"}
              </span>
            </div>

            <div className="mt-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a6a6a6]">
                Requirement 0{idx + 1}
              </p>
              <h3
                className="mt-1 text-xl font-bold text-white"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {doc.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#cfcfcf]">{doc.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
