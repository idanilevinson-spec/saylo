import { useEffect } from "react";

// What was typed before the page's code finished loading (a slow connection)
// or filled in by a password manager. React keeps such text in the box at
// first, but doesn't know about it, and wipes it at the next change on the
// page: an e-mail address disappeared the moment the password was typed.
// This tells the form about it once, as the page comes alive.
export type EarlyFields = Record<string, ((value: string) => void) | { ticked: (value: boolean) => void }>;

export function readTypedEarly(fields: EarlyFields, find: (id: string) => unknown) {
  for (const [id, tell] of Object.entries(fields)) {
    const box = find(id) as { value?: string; checked?: boolean } | null;
    if (!box) continue;
    if (typeof tell === "function") {
      if (box.value) tell(box.value);
    } else if (box.checked) tell.ticked(true);
  }
}

export function useTypedEarly(fields: EarlyFields) {
  useEffect(() => {
    readTypedEarly(fields, (id) => document.getElementById(id));
    // Only as the page comes alive; from then on the form hears every change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
