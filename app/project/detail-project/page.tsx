import { Suspense } from "react";
import { notFound } from "next/navigation";
import ThemeShell from "@/app/components/theme-shell";
import ProjectImage from "@/app/components/project-image";
import ProjectGithubLink from "@/app/components/project-github-link";
import { getProject } from "@/lib/database";
import { getProjectImages, getProjectPeriod } from "@/lib/portfolio-content";
import type { Project } from "@/lib/portfolio-content";

type ProjectDetailPageProps = {
  searchParams: Promise<{ id?: string | string[] }>;
};

export default function ProjectDetailPage({
  searchParams,
}: ProjectDetailPageProps) {
  return (
    <ThemeShell currentPage="Projects">
      <Suspense
        fallback={
          <p className="mx-auto max-w-5xl px-6 py-20 text-sm theme-muted">
            Loading project...
          </p>
        }
      >
        <ProjectDetail searchParams={searchParams} />
      </Suspense>
    </ThemeShell>
  );
}

async function ProjectDetail({ searchParams }: ProjectDetailPageProps) {
  const params = await searchParams;
  const projectId = Array.isArray(params.id) ? params.id[0] : params.id;
  if (!projectId) notFound();

  let project: Project;
  try {
    project = await getProject(projectId);
  } catch (error) {
    console.error("Failed to fetch project details:", error);
    return (
      <p className="mx-auto max-w-5xl px-6 py-20 text-sm theme-muted">
        Project can't load.
      </p>
    );
  }
  if (!project) notFound();

  const images = getProjectImages(project);
  const title = project.project_name || "Project title";
  const period = getProjectPeriod(project);
  const category = project.category || null;

  return (
    <article className="mx-auto max-w-5xl px-6 pb-20 sm:px-10 sm:pb-28">
      <a
        href="/project"
        className="mt-3 inline-flex items-center justify-center rounded-full border theme-border bg-(--tertier-soft) px-6 py-2.5 text-sm font-medium text-(--tertier) shadow-lg transition hover:-translate-y-1 hover:scale-105 hover:text-(--border) theme-action-hover"
        title="View all certificates"
      >
        <b>Back</b>
      </a>
      <div className="mt-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tighter sm:text-6xl line-clamp-2">
          {title}
        </h1>
        <p className="shrink-0 text-md border border-[#82916b] rounded-full px-4 py-2 bg-[#82916b]/30 font-semibold theme-accent-text w-fit">
          {category || null}
        </p>
      </div>

      {images.length > 0 && (
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {images
            .slice(0, 5)
            .map((image, index) =>
              image.image_url ? (
                <ProjectImage
                  key={`${project.id}-image-${index}`}
                  imageUrl={image.image_url}
                  alt={image.image_name || `${title} - foto ${index + 1}`}
                  className={`relative flex min-h-56 items-end rounded-2xl theme-soft p-5 shadow-lg ${index === 0 ? "aspect-video sm:col-span-2" : "aspect-4/3"}`}
                />
              ) : null,
            )}
        </div>
      )}

      <div className="mt-10 border-t theme-border pt-8">
        <p className="text-2xl sm:text-4xl font-bold uppercase mb-4">
          About Project
        </p>
        <div className="flex flex-col gap-5 md:flex md:flex-row md:gap-4">
          <div className="flex-2">
            <p className="mt-1 text-sm theme-muted font-semibold tracking-wider">
              {period || null}
            </p>
            {project.github_repository_url ? (
              <ProjectGithubLink
                href={project.github_repository_url}
                projectName={project.project_name}
              />
            ) : null}
          </div>
          <div className="flex-4">
            <h2 className="text-2xl font-bold">Description</h2>
            <p className="mt-4 whitespace-pre-line text-base leading-8 theme-muted text-justify">
              {project.description || "Project description"}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
