"use server";

import { isSchoolEmail, getAllowedEmailDomain } from "@/lib/auth-domain";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

function textValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function messageUrl(path: string, key: "message" | "error", message: string) {
  return `${path}?${key}=${encodeURIComponent(message)}`;
}

async function getOrigin() {
  const headerStore = await headers();
  return (
    headerStore.get("origin") ??
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "http://localhost:3000"
  );
}

function normalizeExternalUrl(value: string) {
  try {
    const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    const url = new URL(candidate);

    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error();
    }

    return url.toString();
  } catch {
    throw new Error("올바른 HTTP/HTTPS 링크를 입력하세요.");
  }
}

function readProjectForm(formData: FormData) {
  const title = textValue(formData, "title");
  const description = textValue(formData, "description");
  const link = textValue(formData, "service_url");

  if (title.length < 2 || title.length > 80) {
    throw new Error("제목은 2자 이상 80자 이하로 입력하세요.");
  }

  if (description.length < 10 || description.length > 500) {
    throw new Error("설명은 10자 이상 500자 이하로 입력하세요.");
  }

  if (!link) {
    throw new Error("서비스 링크를 입력하세요.");
  }

  return {
    title,
    description,
    service_url: normalizeExternalUrl(link)
  };
}

async function requireStudent() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(messageUrl("/login", "message", "업로드하려면 학교 계정 로그인이 필요합니다."));
  }

  if (!isSchoolEmail(user.email)) {
    await supabase.auth.signOut();
    redirect(messageUrl("/login", "error", "학교 도메인 계정만 업로드할 수 있습니다."));
  }

  return { supabase, user };
}

export async function signInWithOtp(formData: FormData) {
  const email = textValue(formData, "email").toLowerCase();

  if (!email || !isSchoolEmail(email)) {
    redirect(messageUrl("/login", "error", "학교 도메인 이메일을 입력하세요."));
  }

  const supabase = await createClient();
  const origin = await getOrigin();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/`
    }
  });

  if (error) {
    redirect(messageUrl("/login", "error", error.message));
  }

  redirect(messageUrl("/login", "message", "로그인 링크를 이메일로 보냈습니다."));
}

export async function signInWithGoogle() {
  const supabase = await createClient();
  const origin = await getOrigin();
  const domain = getAllowedEmailDomain();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?next=/`,
      queryParams: domain ? { hd: domain } : undefined
    }
  });

  if (error || !data.url) {
    redirect(messageUrl("/login", "error", error?.message ?? "Google 로그인을 시작할 수 없습니다."));
  }

  redirect(data.url);
}

export async function signInWithSchoolSso() {
  const domain = process.env.NEXT_PUBLIC_SCHOOL_SSO_DOMAIN?.trim() || getAllowedEmailDomain();

  if (!domain) {
    redirect(messageUrl("/login", "error", "학교 SSO 도메인이 설정되어 있지 않습니다."));
  }

  const supabase = await createClient();
  const origin = await getOrigin();
  const { data, error } = await supabase.auth.signInWithSSO({
    domain,
    options: {
      redirectTo: `${origin}/auth/callback?next=/`
    }
  });

  if (error || !data.url) {
    redirect(messageUrl("/login", "error", error?.message ?? "학교 SSO 로그인을 시작할 수 없습니다."));
  }

  redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function createProject(formData: FormData) {
  const { supabase, user } = await requireStudent();

  try {
    const payload = readProjectForm(formData);
    const { error } = await supabase.from("projects").insert({
      ...payload,
      owner_id: user.id,
      owner_email: user.email
    });

    if (error) {
      throw error;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "과제를 저장할 수 없습니다.";
    redirect(messageUrl("/", "error", message));
  }

  revalidatePath("/");
  redirect(messageUrl("/", "message", "과제가 업로드되었습니다."));
}

export async function updateProject(projectId: string, formData: FormData) {
  const { supabase, user } = await requireStudent();

  try {
    const payload = readProjectForm(formData);
    const { data, error } = await supabase
      .from("projects")
      .update(payload)
      .eq("id", projectId)
      .eq("owner_id", user.id)
      .select("id")
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      throw new Error("본인이 올린 카드만 수정할 수 있습니다.");
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "과제를 수정할 수 없습니다.";
    redirect(messageUrl(`/projects/${projectId}/edit`, "error", message));
  }

  revalidatePath("/");
  revalidatePath(`/projects/${projectId}/edit`);
  redirect(messageUrl("/", "message", "과제가 수정되었습니다."));
}

export async function deleteProject(projectId: string) {
  const { supabase, user } = await requireStudent();
  const { data, error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId)
    .eq("owner_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    redirect(messageUrl("/", "error", error.message));
  }

  if (!data) {
    redirect(messageUrl("/", "error", "본인이 올린 카드만 삭제할 수 있습니다."));
  }

  revalidatePath("/");
  redirect(messageUrl("/", "message", "과제가 삭제되었습니다."));
}
