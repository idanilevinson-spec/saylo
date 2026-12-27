import { Info } from "lucide-react";
import type { BagrutModuleFormat } from "@/lib/content/bagrut/moduleFormats";

// What a learner must know before trusting a questionnaire's page: who sits
// this exam at all, and where our practice sets differ from it. Shown
// wherever the structure or the sets are, so no page promises more than the
// sets give.
export default function BagrutFormatNotes({
  format,
  className = "",
}: {
  format: BagrutModuleFormat;
  className?: string;
}) {
  const notes = [format.schoolGradeHe, format.setsDifferHe].filter((n): n is string => !!n);
  if (notes.length === 0) return null;
  return (
    <div className={`flex gap-3 rounded-lg border border-card-border p-4 text-sm leading-relaxed ${className}`}>
      <Info size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
      <div className="space-y-2">
        {notes.map((n) => (
          <p key={n}>{n}</p>
        ))}
      </div>
    </div>
  );
}
