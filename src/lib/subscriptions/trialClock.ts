import { supabase } from "@/lib/supabase/browserClient";

let started = false;

// Tells the database that this learner has begun to practise, for practice
// that saves nothing until its end (a Bagrut set, the oral exam). Starts the
// 3 free days if they are still waiting and does nothing otherwise: the
// function only ever fills an empty end date (migration 087). Everything else
// starts the trial by itself, through what it saves.
//
// Once per page load, and never in the way of the practice: a failed call is
// tried again on the next answer.
export function startTrialClock() {
  if (started) return;
  started = true;
  supabase.rpc("start_my_trial").then(
    ({ error }) => {
      if (error) started = false;
    },
    () => {
      started = false;
    },
  );
}
