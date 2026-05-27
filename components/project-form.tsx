import type { Project } from "@/lib/types";
import { Link2, Save, SendHorizontal } from "lucide-react";

type ProjectFormProps = {
  action: (formData: FormData) => Promise<void>;
  project?: Project;
  mode?: "create" | "edit";
};

export function ProjectForm({ action, project, mode = "create" }: ProjectFormProps) {
  const isEdit = mode === "edit";

  return (
    <form action={action} className="project-form">
      <div className="form-grid">
        <label>
          <span>과제 제목</span>
          <input
            name="title"
            type="text"
            minLength={2}
            maxLength={80}
            defaultValue={project?.title}
            placeholder="예: 온실 냉난방 부하 예측 서비스"
            required
          />
        </label>

        <label>
          <span>서비스 링크</span>
          <div className="input-with-icon">
            <Link2 size={18} aria-hidden="true" />
            <input
              name="service_url"
              type="url"
              defaultValue={project?.service_url}
              placeholder="https://..."
              required
            />
          </div>
        </label>
      </div>

      <label>
        <span>설명</span>
        <textarea
          name="description"
          minLength={10}
          maxLength={500}
          defaultValue={project?.description}
          placeholder="모델링 이론, 입력 데이터, 개발한 기능을 간단히 적어주세요."
          required
        />
      </label>

      <div className="form-actions">
        <button className="primary-button" type="submit">
          {isEdit ? <Save size={18} aria-hidden="true" /> : <SendHorizontal size={18} aria-hidden="true" />}
          {isEdit ? "수정 저장" : "과제 업로드"}
        </button>
      </div>
    </form>
  );
}
