import type { Project } from "@/lib/types";

export function displayHost(rawUrl: string) {
  try {
    const url = new URL(rawUrl);
    return url.host.replace(/^www\./, "");
  } catch {
    return rawUrl;
  }
}

export function formatCardDate(value: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    month: "short",
    day: "numeric"
  }).format(new Date(value));
}

export function projectCountLabel(projects: Project[]) {
  return `${projects.length.toLocaleString("ko-KR")}개 과제`;
}
