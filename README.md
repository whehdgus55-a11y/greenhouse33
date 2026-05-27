# 스마트 온실 모델링 과제 공유 플랫폼

Next.js App Router와 Supabase Auth/Database로 만든 과제 공유 웹 플랫폼입니다. 외부 접속자는 로그인 없이 전체 과제를 볼 수 있고, 학교 도메인 계정으로 로그인한 학생만 과제를 업로드, 수정, 삭제할 수 있습니다.

## 주요 기능

- 공개 카드 그리드에서 전체 과제 열람
- 카드 클릭 시 학생이 등록한 외부 서비스 링크로 이동
- Supabase Auth 기반 학교 이메일 로그인
- 로그인한 학생만 제목, 설명, 링크 업로드
- 본인이 올린 카드만 수정 및 삭제
- Supabase Row Level Security로 소유자 권한 보호

## 실행 준비

Node.js LTS가 필요합니다. 이 세션에서 Node.js LTS 설치는 완료됐지만, 기존 PowerShell에는 PATH가 바로 반영되지 않을 수 있으니 새 터미널을 열고 실행하세요.

```bash
cd smart-greenhouse-share
npm install
cp .env.example .env.local
npm run dev
```

`.env.local`에는 Supabase 프로젝트의 URL과 Publishable Key, 학교 이메일 도메인을 입력합니다.

## Supabase 설정

1. Supabase 프로젝트를 생성합니다.
2. `supabase/schema.sql` 내용을 Supabase SQL Editor에서 실행합니다.
3. `schema.sql` 안의 `your-school.ac.kr`을 실제 학교 도메인으로 바꿉니다.
4. Authentication > URL Configuration에서 Site URL과 Redirect URLs를 등록합니다.
   - 개발: `http://localhost:3000`
   - 콜백: `http://localhost:3000/auth/callback`
   - 배포 후: `https://학교-서비스-도메인/auth/callback`
5. Authentication > Providers에서 Email Magic Link를 켭니다.
6. 학교 SSO가 있다면 Supabase SSO 또는 Google OAuth를 연결하고 `.env.local`의 `NEXT_PUBLIC_SCHOOL_SSO_DOMAIN`을 채웁니다.

## 도메인 제한

앱 서버 액션과 인증 콜백에서 `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN`을 검사합니다. DB 레벨에서도 `supabase/schema.sql`의 `is_school_email` 함수와 RLS 정책이 같은 도메인을 검사합니다.
