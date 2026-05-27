import { updateProject } from "@/app/actions";
import { ProjectForm } from "@/components/project-form";
import { isSchoolEmail } from "@/lib/auth-domain";
import { createClient } from "@/lib/supabase/server";
import type { Project } from "@/lib/types";
import { ArrowLeft, Pencil } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

type RouteParams = {
  id: string;
};

type SearchParams = Record<string, string | string[] | undefined>;

function getParam(params: SearchParams, key: string) {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

export default async function EditProjectPage({
  params,
  searchParams
}: {
  params: Promise<RouteParams> | RouteParams;
  searchParams?: Promise<SearchParams> | SearchParams;
}) {
  const { id } = await params;
  const query = searchParams ? await searchParams : {};
  const error = getParam(query, "error");
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?message=수정하려면 학교 계정 로그인이 필요합니다.");
  }

  if (!isSchoolEmail(user.email)) {
    redirect("/login?error=학교 도메인 계정만 수정할 수 있습니다.");
  }

  const { data: project } = await supabase.from("projects").select("*").eq("id", id).single();

  if (!project) {
    notFound();
  }

  const typedProject = project as Project;

  if (typedProject.owner_id !== user.id) {
    redirect("/?error=본인이 올린 카드만 수정할 수 있습니다.");
  }

  const action = updateProject.bind(null, typedProject.id);

  return (
    <main className="auth-shell edit-shell">
      <Link className="back-link" href="/">
        <ArrowLeft size={18} aria-hidden="true" />
        과제 목록
      </Link>

      <section className="auth-panel edit-panel">
        <div className="auth-heading">
          <span className="section-icon">
            <Pencil size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="eyebrow">내 과제</p>
            <h1>카드 수정</h1>
          </div>
        </div>

        {error ? <p className="notice error">{error}</p> : null}
        <ProjectForm action={action} project={typedProject} mode="edit" />
      </section>
    </main>
  );
}
