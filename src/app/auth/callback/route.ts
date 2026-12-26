import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/serverClient";
import { safeNext } from "@/lib/auth/safeNext";

// OAuth (Google, Apple) must redirect here, never straight at a protected
// page like /dashboard. proxy.ts checks for a session on every request to
// a protected route server-side — but exchanging the OAuth `code` for a
// session is exactly what hasn't happened yet at that point, so a
// redirectTo of /dashboard hits proxy.ts with no session, gets bounced
// straight back to /login, and the code (a one-time value) is gone. This
// route does the exchange first, so the session cookie exists by the time
// the browser is sent on to `next`.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // Google, Apple and the auth service itself come back with the reason in
  // the address. Without reading it, someone who pressed "cancel" at Google
  // was told that their email link hadn't worked.
  if (searchParams.get("error")) {
    const expired = searchParams.get("error_code") === "otp_expired";
    return NextResponse.redirect(`${origin}/login?reason=${expired ? "expired" : "oauth"}`);
  }

  // No code, an expired link, or a sign-up link opened in another browser
  // than the one that asked for it (the code only works there). The email is
  // confirmed by then in the last case, so the login page says to sign in.
  return NextResponse.redirect(`${origin}/login?reason=link`);
}
