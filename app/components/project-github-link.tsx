"use client";

import Image from "next/image";

export default function ProjectGithubLink({
  href,
  projectName,
}: {
  href: string;
  projectName: string | null;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`Open GitHub repository ${projectName}`}
      className="project-github-link mt-6 inline-flex items-center gap-3 rounded-xl px-3 py-2 text-(--action) shadow-lg transition hover:-translate-y-1 theme-soft hover:text-(--soft)"
    >
      <Image src="/icons/github-light.png" width={20} height={20} alt="" />
      <span className="text-sm font-semibold">View on GitHub</span>
    </a>
  );
}
