import { createProject, signOut } from "@/app/actions";
import { ProjectCard } from "@/components/project-card";
import { ProjectForm } from "@/components/project-form";
import { isSchoolEmail, schoolDomainLabel } from "@/lib/auth-domain";
import { projectCountLabel } from "@/lib/projects";
import { createClient } from "@/lib/supabase/server";
import type { Project } from "@/lib/types";
import { BookOpen, LogIn, LogOut, Plus, School, Sprout } from "lucide-react";
import Link from "next/link";

type SearchParams = Record<string, string | string[] | undefined>;

function getParam(params: SearchParams, key: string) {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

function noticeFromParams(params: SearchParams) {
  const error = getParam(params, "error");
  const message = getParam(params, "message");

  if (error) {
    return { kind: "error", text: error };
  }

  if (message) {
    return { kind: "success", text: message };
  }

  return null;
}

export default async function Home({
  searchParams
}: {
  searchParams?: Promise<SearchParams> | SearchParams;
}) {
  const params = searchParams ? await searchParams : {};
  const notice = noticeFromParams(params);
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  const projects = (data ?? []) as Project[];
  const canUpload = isSchoolEmail(user?.email);

  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand" href="/">
          <Sprout size={24} aria-hidden="true" />
          <span>GreenLab Share</span>
        </Link>

        <div className="topbar-actions">
          {user ? (
            <>
              <span className="user-chip">
                <School size={16} aria-hidden="true" />
                {user.email}
              </span>
              <form action={signOut}>
                <button className="ghost-button" type="submit">
                  <LogOut size={17} aria-hidden="true" />
                  로그아웃
                </button>
              </form>
            </>
          ) : (
            <Link className="ghost-button" href="/login">
              <LogIn size={17} aria-hidden="true" />
              로그인
            </Link>
          )}
        </div>
      </header>

      <section className="workspace-head">
        <div className="workspace-copy">
          <p className="eyebrow">스마트 온실 모델링 이론과 개발</p>
          <h1>수업 과제 서비스를 한눈에 공유합니다</h1>
          <p>
            학생들이 만든 온실 모델링, 데이터 분석, 제어 시뮬레이션 서비스를
            카드로 모아 보고 바로 실행할 수 있습니다.
          </p>
          <div className="quick-stats" aria-label="플랫폼 상태">
            <span>
              <BookOpen size={18} aria-hidden="true" />
              {projectCountLabel(projects)}
            </span>
            <span>
              <School size={18} aria-hidden="true" />
              {schoolDomainLabel()}
            </span>
          </div>
        </div>

        <div className="workspace-visual" aria-hidden="true">
          <img src="/greenhouse-lab.svg" alt="" />
        </div>
      </section>

      {notice ? <p className={`notice ${notice.kind}`}>{notice.text}</p> : null}
      {error ? <p className="notice error">과제 목록을 불러오지 못했습니다.</p> : null}

      <section className="compose-panel" aria-labelledby="compose-title">
        <div className="section-heading">
          <span className="section-icon">
            <Plus size={18} aria-hidden="true" />
          </span>
          <div>
            <h2 id="compose-title">과제 업로드</h2>
            <p>{canUpload ? "내 서비스 카드를 등록합니다." : "학교 계정으로 로그인하면 등록할 수 있습니다."}</p>
          </div>
        </div>

        {canUpload ? (
          <ProjectForm action={createProject} />
        ) : (
          <div className="readonly-panel">
            <p>외부 접속자는 로그인 없이 공유된 서비스만 열람할 수 있습니다.</p>
            <Link className="primary-button compact" href="/login">
              <LogIn size={18} aria-hidden="true" />
              학교 계정 로그인
            </Link>
          </div>
        )}
      </section>

      <section className="gallery-section" aria-labelledby="gallery-title">
        <div className="gallery-header">
          <div>
            <p className="eyebrow">전체 과제</p>
            <h2 id="gallery-title">공유된 서비스</h2>
          </div>
          <span className="count-pill">{projectCountLabel(projects)}</span>
        </div>

        {projects.length > 0 ? (
          <div className="card-grid">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} isOwner={project.owner_id === user?.id} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Sprout size={30} aria-hidden="true" />
            <p>아직 공유된 과제가 없습니다.</p>
          </div>
        )}
      </section>
    </main>
  );
}
