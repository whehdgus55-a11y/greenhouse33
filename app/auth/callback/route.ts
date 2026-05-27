import { isSchoolEmail } from "@/lib/auth-domain";
import { createClient } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next");
  const safeNext = next?.startsWith("/") ? next : "/";

  if (!code) {
    return NextResponse.redirect(
      new URL("/login?error=인증 링크를 확인할 수 없습니다.", requestUrl.origin)
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(error.message)}`, requestUrl.origin));
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!isSchoolEmail(user?.email)) {
    await supabase.auth.signOut();
    return NextResponse.redirect(
      new URL("/login?error=학교 도메인 계정만 로그인할 수 있습니다.", requestUrl.origin)
    );
  }

  return NextResponse.redirect(new URL(safeNext, requestUrl.origin));
}
