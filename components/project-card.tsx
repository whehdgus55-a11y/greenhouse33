import { deleteProject } from "@/app/actions";
import { displayHost, formatCardDate } from "@/lib/projects";
import type { Project } from "@/lib/types";
import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";

type ProjectCardProps = {
  project: Project;
  isOwner: boolean;
};

export function ProjectCard({ project, isOwner }: ProjectCardProps) {
  const deleteAction = deleteProject.bind(null, project.id);

  return (
    <article className="project-card">
      <a
        className="project-card__body"
        href={project.service_url}
        target="_blank"
        rel="noreferrer"
        aria-label={`${project.title} 외부 서비스 열기`}
      >
        <div className="project-card__meta">
          <span>{formatCardDate(project.created_at)}</span>
          <span>{displayHost(project.service_url)}</span>
        </div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <span className="project-card__open">
          서비스 열기
          <ExternalLink size={16} aria-hidden="true" />
        </span>
      </a>

      {isOwner ? (
        <div className="owner-actions" aria-label="내 과제 관리">
          <Link className="icon-button" href={`/projects/${project.id}/edit`} title="수정">
            <Pencil size={17} aria-hidden="true" />
            <span>수정</span>
          </Link>
          <form action={deleteAction}>
            <button className="icon-button danger" type="submit" title="삭제">
              <Trash2 size={17} aria-hidden="true" />
              <span>삭제</span>
            </button>
          </form>
        </div>
      ) : null}
    </article>
  );
}
