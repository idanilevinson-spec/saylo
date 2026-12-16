import { Presentation } from "lucide-react";
import MixedText from "@/components/MixedText";

interface TeacherExplanationCardProps {
  text: string;
}

// Server-renderable (no client state) — the text is generated once per
// topic and cached (see src/lib/ai/topicIntro.ts), so the page just passes
// in a plain string. Same "teacher" visual language as TeacherSuggestionCard,
// sized as a full-width page section rather than a small dashboard aside.
// unicode-bidi: plaintext lets inline English words (e.g. "one (אחת)") pick
// their own direction instead of being forced into the page's RTL flow —
// same treatment GrammarLessonContent uses for mixed-language prose — and
// MixedText marks them as English, so a screen reader reads them in an
// English voice.
export default function TeacherExplanationCard({ text }: TeacherExplanationCardProps) {
  return (
    <div className="bg-primary/5 border border-primary/20 rounded-lg p-5 flex items-start gap-3">
      <span className="inline-flex w-9 h-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary-hover">
        <Presentation size={18} aria-hidden="true" />
      </span>
      <div>
        <p className="text-sm font-bold text-primary">המורה מסביר</p>
        <p className="mt-1 leading-relaxed" style={{ unicodeBidi: "plaintext" }}>
          <MixedText>{text}</MixedText>
        </p>
      </div>
    </div>
  );
}
