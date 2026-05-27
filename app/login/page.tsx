import { signInWithGoogle, signInWithOtp, signInWithSchoolSso } from "@/app/actions";
import { schoolDomainLabel } from "@/lib/auth-domain";
import { ArrowLeft, KeyRound, Mail, School } from "lucide-react";
import Link from "next/link";

type SearchParams = Record<string, string | string[] | undefined>;

function getParam(params: SearchParams, key: string) {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

export default async function LoginPage({
  searchParams
}: {
  searchParams?: Promise<SearchParams> | SearchParams;
}) {
  const params = searchParams ? await searchParams : {};
  const error = getParam(params, "error");
  const message = getParam(params, "message");
  const hasSchoolSso = Boolean(process.env.NEXT_PUBLIC_SCHOOL_SSO_DOMAIN?.trim());

  return (
    <main className="auth-shell">
      <Link className="back-link" href="/">
        <ArrowLeft size={18} aria-hidden="true" />
        과제 목록
      </Link>

      <section className="auth-panel">
        <div className="auth-heading">
          <span className="section-icon">
            <KeyRound size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="eyebrow">학교 계정</p>
            <h1>로그인</h1>
          </div>
        </div>

        {error ? <p className="notice error">{error}</p> : null}
        {message ? <p className="notice success">{message}</p> : null}

        <form action={signInWithOtp} className="login-form">
          <label>
            <span>학교 이메일</span>
            <div className="input-with-icon">
              <Mail size={18} aria-hidden="true" />
              <input name="email" type="email" placeholder={schoolDomainLabel()} required />
            </div>
          </label>
          <button className="primary-button" type="submit">
            <Mail size={18} aria-hidden="true" />
            매직 링크 받기
          </button>
        </form>

        <div className="auth-divider">
          <span>또는</span>
        </div>

        {hasSchoolSso ? (
          <form action={signInWithSchoolSso}>
            <button className="secondary-button wide" type="submit">
              <School size={18} aria-hidden="true" />
              학교 SSO로 로그인
            </button>
          </form>
        ) : null}

        <form action={signInWithGoogle}>
          <button className="secondary-button wide" type="submit">
            <School size={18} aria-hidden="true" />
            학교 Google 계정으로 로그인
          </button>
        </form>
      </section>
    </main>
  );
}
