// The way on for someone who doesn't know the answer. Multiple choice always
// had it; without it here, a learner stuck on a word they had to type could
// only write nonsense or leave the set.
export default function SkipAnswer({ onSkip }: { onSkip: () => void }) {
  return (
    <div className="mt-3 flex justify-center">
      <button
        type="button"
        onClick={onSkip}
        className="min-h-11 px-4 rounded-lg text-sm text-muted font-medium hover:text-foreground hover:bg-background-2 transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
      >
        לא יודעים? דלגו
      </button>
    </div>
  );
}
