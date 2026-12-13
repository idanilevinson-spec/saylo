"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getActiveUnit, nextStepHref, pathInUnit } from "@/lib/content/courseSession";

const subscribeNever = () => () => {};

// The end of a step opened from a course unit (a writing, a conversation):
// the way on to the unit's next unfinished step (?start=1 on the unit
// page opens it). Elsewhere, the page's own button (`fallback`). Before
// (2026-12-08) these ends offered only "write again" or "another
// conversation", and a course learner lost the path there.
export default function CourseNextStep({ className, fallback = null }: { className: string; fallback?: ReactNode }) {
  const pathname = usePathname();
  // sessionStorage only exists in the browser: nothing on the server pass.
  const mounted = useSyncExternalStore(subscribeNever, () => true, () => false);
  const active = mounted ? getActiveUnit() : null;
  const unit = active && pathInUnit(pathname, active.paths) ? active : null;

  if (!unit) return <>{fallback}</>;
  const from = unit.paths.find((p) => pathInUnit(pathname, [p])) ?? pathname;
  return (
    <Link href={nextStepHref(unit.id, from)} className={className}>
      לשלב הבא ביחידה
    </Link>
  );
}
