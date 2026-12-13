import { PROJECT_CARD_SKILLS_COUNT } from "@/src/config/constants";
import {
  HiddenTag,
  RowIndex,
  ViewLink,
  rowClasses,
  rowTitleClasses,
} from "@/src/features/admin/shared/admin-list";
import { cn } from "@/src/lib/utils";
import { ProjectResponse } from "@/src/types";

import { useOpenProject } from "./state/use-open-project";

interface Props {
  project: ProjectResponse;
  index: number;
  onEnter: () => void;
  onLeave: () => void;
}

export default function ProjectRow({ project, index, onEnter, onLeave }: Props) {
  const { onOpen } = useOpenProject();
  const stack = project.techStack.slice(0, PROJECT_CARD_SKILLS_COUNT);
  const extra = project.techStack.length - stack.length;

  return (
    <div className="flex min-w-0 flex-1 items-start gap-4">
      <button
        type="button"
        aria-label={`Edit ${project.name}`}
        onClick={() => {
          onLeave();
          onOpen(project._id);
        }}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        className={cn(rowClasses, "no-cursor")}
      >
        <RowIndex index={index} />
        <span className="min-w-0 flex-1">
          <span
            className={cn(
              rowTitleClasses,
              "font-anton text-3xl leading-none uppercase sm:text-4xl",
              project.hide && "opacity-50"
            )}
          >
            {project.name}
          </span>
          <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-white/60">
            {stack.map((tech, i) => (
              <span key={tech} className="flex items-center gap-3">
                {tech}
                {i !== stack.length - 1 && (
                  <span aria-hidden="true" className="size-1 rounded-full bg-white/30" />
                )}
              </span>
            ))}
            {extra > 0 && <span className="font-mono text-xs text-white/40">+{extra}</span>}
            {project.hide && <HiddenTag />}
          </span>
        </span>
        <span className="shrink-0 pt-1 font-mono text-sm text-white/50">{project.year}</span>
      </button>
      {!project.hide && (
        <ViewLink href={`/projects/${project.slug}`} label={`Open ${project.name} on the site`} />
      )}
    </div>
  );
}
