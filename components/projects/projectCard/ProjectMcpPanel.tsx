import type { Project } from "@/lib/projects";
import { Lang } from "@/models/enums";
import type { ProjectsDict } from "@/models/types";
import { ArrowUpRight, Plug } from "lucide-react";

type ProjectMcpPanelProps = {
  project: Project;
  lang: Lang;
  dict: ProjectsDict;
};

/**
 * Short note about the project's MCP server, under its card, with a link to the page of
 * its website that explains how to connect it. Uses the project's theme variables.
 */
export const ProjectMcpPanel = ({
  project,
  lang,
  dict,
}: ProjectMcpPanelProps) => {
  const { mcp } = project;
  if (!mcp) return null;
  const docs = project.url ? `${project.url}/${lang}/mcp` : undefined;

  return (
    <div className="reveal mx-auto mt-16 max-w-[76rem] px-4 sm:px-6 lg:mt-20 lg:px-8">
      <div className="project-mcp flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6">
        <span
          aria-hidden
          className="project-mcp-icon grid h-11 w-11 shrink-0 place-items-center"
        >
          <Plug className="h-5 w-5" />
        </span>
        <p className="project-description max-w-3xl flex-1 leading-relaxed">
          {mcp.text[lang]}
        </p>
        {docs && (
          <a
            href={docs}
            target="_blank"
            rel="noopener noreferrer"
            className="project-btn project-btn-ghost shrink-0 self-start sm:self-center"
          >
            {dict.mcpInstall}
            <ArrowUpRight className="h-4 w-4" />
          </a>
        )}
      </div>
    </div>
  );
};
