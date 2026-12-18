"use client";

import { useEffect } from "react";
import { CLASS_CODE_STORAGE_KEY } from "@/lib/classes/classCode";

// Keeps the class code in this browser, so it survives the sign-up, the
// email confirmation and a Google/Apple round trip; ClassJoinClaimer uses
// it once the learner is inside.
export default function RememberClassCode({ code }: { code: string }) {
  useEffect(() => {
    try {
      localStorage.setItem(CLASS_CODE_STORAGE_KEY, code);
    } catch {
      // Private mode: the learner can open the link again after signing in.
    }
  }, [code]);
  return null;
}
