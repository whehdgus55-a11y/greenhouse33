export function getAllowedEmailDomain() {
  const raw = process.env.NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN?.trim().toLowerCase();
  return raw ? raw.replace(/^@/, "") : "";
}

export function isSchoolEmail(email?: string | null) {
  const domain = getAllowedEmailDomain();

  if (!email) {
    return false;
  }

  if (!domain) {
    return true;
  }

  return email.toLowerCase().endsWith(`@${domain}`);
}

export function schoolDomainLabel() {
  const domain = getAllowedEmailDomain();
  return domain ? `@${domain}` : "학교 이메일";
}
