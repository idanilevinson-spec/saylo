import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/serverClient";
import { supabaseAdmin } from "@/lib/supabase/adminClient";
import { normalizeClassCode } from "@/lib/classes/classCode";

// Adds the signed-in learner to the class whose join code they opened
// (/join/<code>, kept in the browser until now). The tables are
// service-role only (seed 086); the learner's own id comes from the
// session, never from the body.
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { code?: unknown } | null;
  const code = normalizeClassCode(body?.code);
  if (!code) return NextResponse.json({ error: "invalid code" }, { status: 400 });

  const { data: group } = await supabaseAdmin.from("class_groups").select("id, name").eq("join_code", code).maybeSingle();
  if (!group) return NextResponse.json({ error: "unknown code" }, { status: 404 });

  // No profile yet (still in setup): keep the code and try again later.
  const { data: profile } = await supabase.from("profiles").select("id").eq("id", user.id).maybeSingle();
  if (!profile) return NextResponse.json({ error: "no profile yet" }, { status: 409 });

  const { error } = await supabaseAdmin
    .from("class_members")
    .upsert({ class_id: group.id, profile_id: user.id }, { onConflict: "class_id,profile_id", ignoreDuplicates: true });
  if (error) return NextResponse.json({ error: "could not join" }, { status: 500 });

  return NextResponse.json({ name: group.name });
}
