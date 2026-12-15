import type { FillBlankContent } from "@/types/exercises";
import SentenceAudioButtons from "@/components/SentenceAudioButtons";
import { filledSentence } from "@/lib/exercises/spokenSentence";

// After a wrong fill-in: the whole sentence with the right answer in place,
// and the rule behind it (the item's rule, else its hint), so "not quite" comes with a why.
// The right sentence can be heard too (normal and slow), for a learner who
// reads English slowly or learns by ear.
export default function FillBlankExplanation({ content }: { content: FillBlankContent }) {
  const [before, after = ""] = content.sentence.split("___");
  return (
    <div className="mt-1.5 space-y-1 text-sm">
      <p dir="ltr" lang="en" className="text-left font-content">
        {before}
        <strong className="rounded bg-success/15 px-1 font-bold">{content.correctAnswer}</strong>
        {after}
      </p>
      <SentenceAudioButtons key={content.sentence} text={filledSentence(content)} />
      {(content.rule ?? content.hint) && (
        <p className="text-muted">
          למה: <span className="text-foreground">{content.rule ?? content.hint}</span>
        </p>
      )}
    </div>
  );
}
