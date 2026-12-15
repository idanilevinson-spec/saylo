import { dictationDiff } from "@/lib/exercises/dictationDiff";

// After a wrong dictation: the right sentence with the words the learner
// missed or wrote differently highlighted (as a fill-in shows its answer),
// how many words were right, and the missed words named in text, so the
// mark isn't carried by colour alone.
export default function DictationExplanation({ given, correctAnswer }: { given: string; correctAnswer: string }) {
  const d = dictationDiff(given, correctAnswer);
  // "before," -> highlight "before", keep the comma plain.
  const split = (t: string) => {
    const m = t.match(/^(.*?)([.,!?;:"()]*)$/);
    return { word: m?.[1] || t, tail: m?.[1] ? m[2] : "" };
  };
  const missed = d.words.filter((w) => !w.ok).map((w) => split(w.text).word);
  return (
    <div className="mt-1.5 space-y-1 text-sm">
      <p dir="ltr" lang="en" className="text-left font-content">
        {d.words.map((w, i) => (
          <span key={i}>
            {i > 0 && " "}
            {w.ok ? (
              w.text
            ) : (
              <>
                <strong className="rounded bg-success/15 px-1 font-bold underline decoration-2 underline-offset-2">{split(w.text).word}</strong>
                {split(w.text).tail}
              </>
            )}
          </span>
        ))}
      </p>
      {missed.length > 0 ? (
        <p className="text-muted">
          כתבתם נכון {d.correct} מתוך {d.total} מילים. חסר או נכתב אחרת:{" "}
          <span dir="ltr" lang="en" className="font-content font-medium text-foreground">
            {missed.join(", ")}
          </span>
        </p>
      ) : (
        d.extra > 0 && <p className="text-muted">כל המילים נכונות, אבל נוספה מילה שלא נאמרה.</p>
      )}
    </div>
  );
}
