"use client";

import Link from "next/link";
import {
  formatCertificateDate,
  formatProjectDate,
  type Certificate,
  type PersonalData,
  type Project,
} from "@/lib/portfolio-content";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { getCertificates, getPersonalData, getProjects } from "@/lib/database";
import ProjectImage from "@/app/components/project-image";

export default function Home() {
  const [personalData, setPersonalData] = useState<PersonalData | null>(null);
  const [isLoadingPersonalData, setIsLoadingPersonalData] = useState(true);
  const [personalDataError, setPersonalDataError] = useState(false);
  const [isNavbarFloating, setIsNavbarFloating] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [projectsError, setProjectsError] = useState(false);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [isLoadingCertificates, setIsLoadingCertificates] = useState(true);
  const [certificatesError, setCertificatesError] = useState(false);
  const certificatesSectionRef = useRef<HTMLElement>(null);
  const certificatesStickyRef = useRef<HTMLDivElement>(null);
  const certificatesContentRef = useRef<HTMLDivElement>(null);
  const certificateViewportRef = useRef<HTMLDivElement>(null);
  const certificateTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    queueMicrotask(() =>
      setIsDarkTheme(window.localStorage.getItem("portfolio-theme") === "dark"),
    );
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadCertificates = async () => {
      try {
        const data = await getCertificates();
        if (isMounted) setCertificates(data);
      } catch (error) {
        console.error("Failed to fetch certificates:", error);
        if (isMounted) setCertificatesError(true);
      } finally {
        if (isMounted) setIsLoadingCertificates(false);
      }
    };

    void loadCertificates();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const section = certificatesSectionRef.current;
    const sticky = certificatesStickyRef.current;
    const content = certificatesContentRef.current;
    const viewport = certificateViewportRef.current;
    const track = certificateTrackRef.current;
    const desktopMotion = window.matchMedia(
      "(min-width: 768px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)",
    );
    if (
      !section ||
      !sticky ||
      !content ||
      !viewport ||
      !track ||
      isLoadingCertificates ||
      certificatesError ||
      certificates.length === 0
    ) {
      return;
    }

    const stickyTop = 0;
    let scrollDistance = 0;
    let frame = 0;

    const reset = () => {
      section.style.height = "";
      section.style.minHeight = "";
      sticky.style.position = "";
      sticky.style.top = "";
      sticky.style.height = "";
      sticky.style.overflow = "";
      sticky.style.display = "";
      sticky.style.flexDirection = "";
      content.style.paddingTop = "";
      content.style.paddingBottom = "";
      viewport.style.flex = "";
      viewport.style.minHeight = "";
      viewport.style.overflow = "";
      track.style.transform = "";
    };

    const updateTrack = () => {
      frame = 0;
      if (!scrollDistance) return;
      const sectionTop = section.getBoundingClientRect().top + window.scrollY;
      const progress = Math.max(
        0,
        Math.min(1, (window.scrollY - sectionTop) / scrollDistance),
      );
      track.style.transform = `translate3d(0, ${-scrollDistance * progress}px, 0)`;
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateTrack);
    };

    const measure = () => {
      if (!desktopMotion.matches) {
        scrollDistance = 0;
        reset();
        return;
      }
      const stickyHeight = window.innerHeight;
      content.style.paddingTop = "0px";
      content.style.paddingBottom = "0px";
      sticky.style.position = "sticky";
      sticky.style.top = `${stickyTop}px`;
      sticky.style.height = `${stickyHeight}px`;
      sticky.style.overflow = "hidden";
      sticky.style.display = "flex";
      sticky.style.flexDirection = "column";
      viewport.style.flex = "1 1 0%";
      viewport.style.minHeight = "0";
      viewport.style.overflow = "hidden";
      const distance = track.scrollHeight - viewport.clientHeight;
      if (distance <= 0) {
        scrollDistance = 0;
        reset();
        return;
      }

      scrollDistance = distance;
      section.style.height = `${stickyHeight + distance}px`;
      onScroll();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(track);
    window.addEventListener("resize", measure);
    desktopMotion.addEventListener("change", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    measure();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      desktopMotion.removeEventListener("change", measure);
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
      reset();
    };
  }, [certificates.length, certificatesError, isLoadingCertificates]);

  useEffect(() => {
    const updateNavbar = () => setIsNavbarFloating(window.scrollY > 24);

    updateNavbar();
    window.addEventListener("scroll", updateNavbar, { passive: true });

    return () => window.removeEventListener("scroll", updateNavbar);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadPersonalData = async () => {
      try {
        const data = await getPersonalData();
        if (isMounted) setPersonalData((data as PersonalData | null) ?? null);
      } catch (error) {
        console.error("Failed to fetch personal information:", error);
        if (isMounted) setPersonalDataError(true);
      } finally {
        if (isMounted) setIsLoadingPersonalData(false);
      }
    };

    void loadPersonalData();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadProjects = async () => {
      try {
        const data = await getProjects();
        if (isMounted) setProjects(data);
      } catch (error) {
        console.error("Failed to fetch projects:", error);
        if (isMounted) setProjectsError(true);
      } finally {
        if (isMounted) setIsLoadingProjects(false);
      }
    };

    void loadProjects();

    return () => {
      isMounted = false;
    };
  }, []);

  const displayValue = (
    value: string | number | null | undefined,
    fallback: string,
  ) =>
    value === null || value === undefined || value === "" ? fallback : value;
  const heroName = String(
    displayValue(
      personalData?.family_name,
      isLoadingPersonalData ? "Loading..." : "...",
    ),
  );
  return (
    <main
      data-theme={isDarkTheme ? "dark" : "light"}
      className="theme-page min-h-screen"
    >
      <header
        style={{
          width: isNavbarFloating ? "min(calc(100vw - 2rem), 42rem)" : "100vw",
        }}
        className={`fixed left-1/2 top-0 z-50 flex -translate-x-1/2 items-center justify-between transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isNavbarFloating
            ? "top-4 h-14 rounded-full theme-floating px-5 shadow-lg backdrop-blur-lg sm:px-8"
            : "h-20 theme-header px-6 sm:px-32"
        }`}
      >
        <a
          href="#home"
          className="shrink-0 text-lg font-semibold tracking-tight"
        >
          Edward<span className="theme-accent-text">.</span>
        </a>
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-6 text-md theme-muted transition-colors duration-300 sm:flex"
        >
          <a
            className="transition theme-hover hover:-translate-y-0.5"
            href="#tentang"
          >
            About
          </a>
          <a
            className="transition theme-hover hover:-translate-y-0.5"
            href="#proyek"
          >
            Projects
          </a>
          <Link
            className="transition theme-hover hover:-translate-y-0.5"
            href="/#sertifikat"
          >
            Certificates
          </Link>
        </nav>
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label={
              isDarkTheme ? "Aktifkan tema terang" : "Aktifkan tema gelap"
            }
            aria-pressed={isDarkTheme}
            onClick={() => {
              const nextTheme = !isDarkTheme;
              setIsDarkTheme(nextTheme);
              window.localStorage.setItem(
                "portfolio-theme",
                nextTheme ? "dark" : "light",
              );
            }}
            className="ml-auto mr-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full theme-toggle transition hover:scale-105 sm:ml-0 cursor-pointer shadow-lg hover:shadow-none"
            title={isDarkTheme ? "Light Mode" : "Dark Mode"}
          >
            {isDarkTheme ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <circle cx="12" cy="12" r="4" />
                <path
                  strokeLinecap="round"
                  d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"
                />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.6 8.6 0 1 0 20.2 15.1Z"
                />
              </svg>
            )}
          </button>
          <a
            href="#kontak"
            className={`shrink-0 rounded-full border theme-border px-4 py-2 text-sm font-medium transition-all duration-300 theme-hover ${isNavbarFloating ? "theme-floating-cta" : ""} hover:-translate-y-1`}
          >
            Contact me
          </a>
        </div>
      </header>

      <section
        id="home"
        className="relative isolate flex min-h-svh w-full flex-col items-center justify-center overflow-hidden border-b theme-border bg-theme-hero px-4 pt-15 text-white sm:px-8"
      >
        <div // ini untuk grid background
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-[.12] [background-image:linear-gradient(#aab49a_1px,transparent_1px),linear-gradient(90deg,#aab49a_1px,transparent_1px)] [background-size:32px_32px] hero-grid"
        />

        <div // ini untuk text marquee
          className="absolute inset-x-0 top-[38%] -z-10 -translate-y-1/2 overflow-hidden"
          aria-hidden="true"
        >
          <div className="hero-name-track whitespace-nowrap text-[clamp(5rem,12vw,40rem)] font-black italic [font-synthesis:style] uppercase leading-none tracking-[-.07em] text-(--hero-fg)/84 select-none">
            <span>
              {isLoadingPersonalData
                ? "Loading..."
                : [
                    displayValue(personalData?.short_name, "EDWARD"),
                    displayValue(personalData?.family_name, "HUTAURUK"),
                  ]
                    .filter(Boolean)
                    .join(" ") || "Edward"}
              &nbsp;&nbsp;
              {isLoadingPersonalData
                ? "Loading..."
                : [
                    displayValue(personalData?.short_name, "EDWARD"),
                    displayValue(personalData?.family_name, "HUTAURUK"),
                  ]
                    .filter(Boolean)
                    .join(" ") || "Edward"}
              &nbsp;&nbsp;
            </span>
            <span>
              {isLoadingPersonalData
                ? "Loading..."
                : [
                    displayValue(personalData?.short_name, "EDWARD"),
                    displayValue(personalData?.family_name, "HUTAURUK"),
                  ]
                    .filter(Boolean)
                    .join(" ") || "Edward"}
              &nbsp;&nbsp;
              {isLoadingPersonalData
                ? "Loading..."
                : [
                    displayValue(personalData?.short_name, "EDWARD"),
                    displayValue(personalData?.family_name, "HUTAURUK"),
                  ]
                    .filter(Boolean)
                    .join(" ") || "Edward"}
              &nbsp;&nbsp;
            </span>
          </div>
        </div>

        <div className="relative z-10 flex w-full max-w-6xl flex-1 flex-col items-center justify-center text-center">
          <p
            className={`absolute left-0 top-[16%] flex items-center gap-2 text-sm font-semibold uppercase tracking-[.18em] ${isDarkTheme ? "text-[#d3fb97]" : "text-[#81c31d]"} sm:text-xs`}
          >
            <span
              className={`h-2 w-2 rounded-full ${isDarkTheme ? "bg-[#d3fb97]" : "bg-[#81c31d]"}`}
            />
            {isLoadingPersonalData
              ? "Loading..."
              : displayValue(
                  personalData?.current_status,
                  "Open to opportunities",
                )}
          </p>
          <p className="absolute right-0 top-[16%] hidden text-sm font-semibold uppercase tracking-[.14em] text-(--hero-fg)/72 md:block">
            [ INFORMATION SYSTEMS / AI / SOFTWARE ]
          </p>

          <div className="absolute bottom-0 h-[min(85svh,1200px)] w-[min(86vw,460px)]">
            <Image // image di depan text
              src={
                isLoadingPersonalData
                  ? "/default_profile_picture.png"
                  : String(
                      displayValue(
                        personalData?.image_path,
                        "/default_profile_picture.png",
                      ),
                    )
              }
              alt="Edward Hutauruk"
              fill
              priority
              sizes="(max-width: 640px) 80vw, 680px"
              draggable="false"
              className="object-contain object-bottom select-none grayscale contrast-110 brightness-90 hover:grayscale-0 transition duration-300"
            />
          </div>

          <a
            href="#tentang"
            className="absolute bottom-4 flex flex-col items-center gap-1 text-[10px] font-medium uppercase tracking-[.18em] text-white/75 transition hover:text-white"
          >
            Scroll to explore
            <span
              aria-hidden="true"
              className="h-2 w-2 rotate-45 border-b border-r border-white"
            />
          </a>
        </div>
        <style jsx>
          {`
            @keyframes hero-name-scroll {
              to {
                transform: translateX(-50%);
              }
            }
            .hero-name-track {
              display: flex;
              width: max-content;
              animation: hero-name-scroll 28s linear infinite;
            }
            @media (prefers-reduced-motion: reduce) {
              .hero-name-track {
                animation: none;
              }
            }
          `}
        </style>
        {personalDataError && (
          <p className="sr-only" role="status">
            Could not load profile information.
          </p>
        )}
        <div className="sr-only">
          <h1>{heroName}</h1>
          <p>
            {isLoadingPersonalData
              ? "Loading..."
              : displayValue(personalData?.job_description, "")}
          </p>
        </div>
      </section>

      <section id="tentang" className="border-y theme-border theme-surface">
        <div className="mx-auto max-w-6xl px-6 pt-8 sm:px-10 sm:pt-12">
          <h2 className="text-4xl font-semibold tracking-[-.04em] sm:text-5xl">
            About Me
          </h2>
        </div>
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 sm:px-10 sm:py-12 md:grid-cols-[.9fr_1.1fr] md:gap-12">
          <div>
            <p className="max-w-2xl text-base leading-8 theme-muted text-justify">
              {isLoadingPersonalData
                ? "Loading..."
                : displayValue(
                    personalData?.job_description,
                    "Description could not be loaded.",
                  )}
            </p>
          </div>
          <dl className="divide-y theme-dividers self-start border-t theme-border">
            <div className="flex items-center justify-between gap-5 py-4 text-sm">
              <dt className="theme-muted">Name</dt>
              <dd className="text-right font-semibold">
                {isLoadingPersonalData
                  ? "Loading..."
                  : displayValue(
                      personalData?.full_name,
                      "Edward Antonio Herlambang Hutauruk",
                    )}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-5 py-4 text-sm">
              <dt className="theme-muted">Institution</dt>
              <dd className="text-right font-semibold">
                {isLoadingPersonalData
                  ? "Loading..."
                  : displayValue(personalData?.current_institution, "-")}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-5 py-4 text-sm">
              <dt className="theme-muted">My Area of ​​Expertise</dt>
              <dd className="text-right font-semibold">
                {isLoadingPersonalData
                  ? "Loading..."
                  : displayValue(personalData?.university_major, "-")}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-5 py-4 text-sm">
              <dt className="theme-muted">Status</dt>
              <dd className="text-right font-semibold">
                {isLoadingPersonalData
                  ? "Loading..."
                  : displayValue(
                      personalData?.current_status,
                      "Open to opportunities",
                    )}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section
        id="proyek"
        className="mx-auto max-w-6xl px-6 py-20 sm:px-10 sm:py-24"
      >
        <div>
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="flex flex-col gap-3">
              <p className="text-xs uppercase theme-accent-text">Projects</p>
              <h2 className="text-3xl font-semibold tracking-[-.04em] sm:text-4xl">
                Selected Projects
              </h2>
              <p className="max-w-md text-sm leading-6 theme-muted">
                A few projects i&apos;ve worked on.
              </p>
            </div>
            <a
              href="/project"
              className="mb-3 px-6 py-2.5 text-sm shrink-0 items-center justify-center rounded-full theme-border transition hover:scale-105 sm:ml-0 cursor-pointer hover:-translate-y-1 shadow-lg bg-(--tertier-soft) text-(--tertier) theme-action-hover hover:text-(--border) font-medium"
              title="View all certificates"
            >
              <b>View all projects</b>
            </a>
          </div>
          <div className="mt-5 flex flex-col">
            {isLoadingProjects ? (
              <p className="rounded-3xl border theme-border p-6 text-sm theme-muted">
                Loading projects...
              </p>
            ) : projectsError ? (
              <p
                className="rounded-3xl border theme-border p-6 text-sm theme-muted"
                role="status"
              >
                Projects could not be loaded.
              </p>
            ) : projects.length === 0 ? (
              <p className="rounded-3xl border theme-border p-6 text-sm theme-muted">
                No projects to display yet.
              </p>
            ) : (
              projects.slice(0, 3).map((project, projectIndex) => {
                const projectImages = (project.project_images ?? []).slice(
                  0,
                  4,
                );
                const imageSlots =
                  projectImages.length > 0 ? projectImages : [null];
                const projectStart = formatProjectDate(project.start_date);
                const projectEnd = formatProjectDate(project.finished_date);

                return (
                  <article
                    key={project.id ?? `project-${projectIndex}`}
                    className="grid gap-6 border-t theme-border py-8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-start md:gap-10"
                  >
                    <div className="grid grid-cols-2 gap-4.5 sm:gap-5">
                      {imageSlots.map((image, imageIndex) =>
                        image?.image_url ? (
                          <ProjectImage
                            key={`${project.id ?? projectIndex}-photo-${imageIndex}`}
                            imageUrl={image.image_url}
                            alt={
                              image.image_name ||
                              `${project.project_name} - foto ${imageIndex + 1}`
                            }
                            className={`aspect-video rounded-lg theme-soft shadow-2xl cursor-pointer hover:-translate-y-1 transition duration-300 ${projectImages.length === 1 ? "col-span-2" : ""}`}
                          />
                        ) : (
                          <div
                            key={`${project.id ?? projectIndex}-photo-${imageIndex}`}
                            className="flex aspect-video items-center justify-center rounded-lg theme-soft text-xs theme-subtle shadow-lg"
                          >
                            Image unavailable
                          </div>
                        ),
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <h3 className="text-xl font-semibold tracking-tight sm:text-2xl line-clamp-1">
                          {project.project_name}
                        </h3>
                        <span className="rounded-full border theme-border px-3 py-1 text-xs theme-accent-text">
                          {project.category || "Category"}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider theme-subtle">
                        {projectStart || projectEnd ? (
                          <>
                            <span className="h-2 w-2 shrink-0 rounded-full theme-accent" />
                            <span>{projectStart || projectEnd}</span>
                            {projectStart && projectEnd && (
                              <>
                                <span
                                  aria-hidden="true"
                                  className="h-px w-8 theme-accent"
                                />
                                <span className="h-2 w-2 shrink-0 rounded-full theme-accent" />
                                <span>{projectEnd}</span>
                              </>
                            )}
                          </>
                        ) : (
                          "No date"
                        )}
                      </div>
                      <p className="mt-4 max-w-2xl text-sm leading-7 theme-muted text-justify line-clamp-6">
                        {project.description || "No description yet"}
                      </p>
                      <div className="flex gap-4">
                        {project.github_repository_url ? (
                          <a
                            href={project.github_repository_url || "#"}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open GitHub repository ${project.project_name}`}
                            className={`mt-6 inline-flex items-center gap-3 rounded-xl px-3 py-2 transition ${isDarkTheme ? "bg-[#1f2135] theme-action-hover" : "theme-soft hover:bg-[#1f2135]!"} hover:-translate-y-1 text-(--action) hover:text-(--soft) shadow-lg`}
                          >
                            <Image
                              src="/icons/github-light.png"
                              width={20}
                              height={20}
                              alt=""
                            />
                            <p className="text-sm font-semibold">
                              View on GitHub
                            </p>
                          </a>
                        ) : null}
                        <a
                          href={`/project/detail-project?id=${project.id}`}
                          aria-label={`Open project detail ${project.project_name}`}
                          className={`mt-6 inline-flex items-end gap-2 rounded-xl px-4 py-2 transition theme-border theme-action-hover hover:-translate-y-1 text-(--action) hover:text-(--soft) shadow-lg`}
                        >
                          <p className="text-xs font-semibold">See details</p>
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>

      <section
        id="sertifikat"
        ref={certificatesSectionRef}
        className="border-y theme-border theme-surface"
      >
        <div ref={certificatesStickyRef}>
          <div
            ref={certificatesContentRef}
            className="mx-auto max-w-6xl py-20 px-6 sm:px-10 sm:py-24 md:grid md:h-full md:w-full md:grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)] md:grid-rows-1 md:items-center md:gap-10"
          >
            <div className="flex flex-col items-start justify-center gap-3 md:h-full">
              <p className="text-xs uppercase theme-accent-text">
                Certificates
              </p>
              <h2 className="text-3xl font-semibold tracking-[-.04em] sm:text-4xl">
                Certifications
              </h2>
              <p className="max-w-md text-sm leading-6 theme-muted">
                A few courses and credentials I&apos;ve completed.
              </p>
              <a
                href="/certificate"
                className="mt-3 inline-flex items-center justify-center rounded-full border theme-border bg-(--tertier-soft) px-6 py-2.5 text-sm font-medium text-(--tertier) shadow-lg transition hover:-translate-y-1 hover:scale-105 hover:text-(--border) theme-action-hover"
                title="View all certificates"
              >
                <b>View all certificates</b>
              </a>
            </div>

            <div
              ref={certificateViewportRef}
              className="mt-8 flex flex-col md:mt-0 md:h-full md:min-h-0 md:overflow-hidden"
            >
              <div
                ref={certificateTrackRef}
                className="flex shrink-0 flex-col gap-5 py-6 px-4"
              >
                {isLoadingCertificates ? (
                  <p className="border-b theme-border py-7 text-sm theme-muted">
                    Loading certificates...
                  </p>
                ) : certificatesError ? (
                  <p
                    className="border-b theme-border py-7 text-sm theme-muted"
                    role="status"
                  >
                    Certificates could not be loaded.
                  </p>
                ) : certificates.length === 0 ? (
                  <p className="border-b theme-border py-7 text-sm theme-muted">
                    No certificates to display yet.
                  </p>
                ) : (
                  certificates.slice(0, 8).map((certificate, index) => {
                    const title =
                      certificate.certificate_name || "Certificate title";

                    return (
                      <article
                        key={certificate.id ?? `certificate-${index}`}
                        className="grid gap-5 rounded-2xl theme-page p-4 shadow-lg sm:p-5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-center md:gap-6"
                      >
                        {certificate.image_url ? (
                          <ProjectImage
                            imageUrl={certificate.image_url}
                            alt={`Certificate image: ${title}`}
                            className="aspect-video rounded-xl theme-soft shadow-lg transition duration-300 hover:-translate-y-1 cursor-pointer"
                          />
                        ) : (
                          <div className="flex aspect-video items-center justify-center rounded-xl theme-soft text-xs theme-subtle shadow-lg">
                            Certificate image unavailable
                          </div>
                        )}

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">
                              {title}
                            </h3>
                            {certificate.category && (
                              <span className="rounded-full border theme-border px-3 py-1 text-xs theme-accent-text">
                                {certificate.category}
                              </span>
                            )}
                          </div>
                          <div className="mt-2 flex flex-row justify-start items-center gap-2">
                            <p className="text-sm font-semibold leading-7 theme-muted">
                              {certificate.certificate_authority ||
                                "Certificate authority"}
                            </p>
                            <span
                              aria-hidden="true"
                              className="h-px w-4 theme-accent"
                            />
                            <p className="text-xs uppercase tracking-wider theme-muted font-semibold">
                              {formatCertificateDate(
                                certificate.date_obtained,
                              ) || null}
                            </p>
                          </div>
                          {certificate.credential_url ? (
                            <a
                              href={certificate.credential_url}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-2 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 transition hover:-translate-y-1 shadow-lg theme-action-hover text-(--action) hover:text-(--soft)"
                            >
                              <p className="text-xs font-semibold">
                                View credential
                              </p>
                            </a>
                          ) : null}
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer
        id="kontak"
        className="mx-auto max-w-6xl px-6 py-16 sm:px-10 sm:py-20"
      >
        <div className="flex flex-col justify-between gap-8 border-b theme-border pb-12 sm:flex-row sm:items-end">
          <div>
            <h2 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight tracking-tighter sm:text-5xl">
              Think we’d make a great team?
              <br />
              Let’s connect!
            </h2>
          </div>
          <a
            href="mailto:edwardahhutauruk@gmail.com"
            className="w-fit rounded-full theme-action px-5 py-3 text-sm font-medium transition duration-300 theme-action-hover"
          >
            <b>Send an email</b>
          </a>
        </div>
        <div className="flex flex-col justify-between gap-5 pt-6 text-xs theme-subtle sm:flex-row">
          <p>© 2026 - Edward Antonio Herlambang Hutauruk</p>
          <div className="flex gap-5">
            <a
              className="transition theme-hover flex items-center gap-2"
              href={
                personalData?.linkedin_url
                  ? personalData.linkedin_url
                  : "https://linkedin.com"
              }
              target="_blank"
            >
              <Image
                src="/icons/linkedin.png"
                alt=""
                width={18}
                height={18}
                className="object-cover object-center select-none"
                draggable="false"
              />
              LinkedIn
            </a>
            <a
              className="transition theme-hover flex items-center gap-2"
              href={
                personalData?.github_url
                  ? personalData.github_url
                  : "httpshttps://github.com"
              }
              target="_blank"
            >
              {isDarkTheme ? (
                <Image
                  src="/icons/github-light.png"
                  alt=""
                  width={20}
                  height={20}
                  className="object-cover object-center select-none"
                  draggable="false"
                />
              ) : (
                <Image
                  src="/icons/github.png"
                  alt=""
                  width={20}
                  height={20}
                  className="object-cover object-center select-none"
                  draggable="false"
                />
              )}
              GitHub
            </a>
            <a
              className="transition theme-hover flex items-center gap-2"
              href={
                personalData?.instagram_url
                  ? personalData.instagram_url
                  : "https://instagram.com"
              }
              target="_blank"
            >
              <Image
                src="/icons/instagram.png"
                alt=""
                width={20}
                height={20}
                className="object-cover object-center select-none"
                draggable="false"
              />
              Instagram
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
