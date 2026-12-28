import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ThemeShell from "@/app/components/theme-shell";
import ProjectImage from "@/app/components/project-image";
import { getCertificate } from "@/lib/database";
import { formatCertificateDate } from "@/lib/portfolio-content";

type CertificateDetailPageProps = {
  searchParams: Promise<{ id?: string | string[] }>;
};

export default function CertificateDetailPage({
  searchParams,
}: CertificateDetailPageProps) {
  return (
    <ThemeShell currentPage="Certificates">
      <Suspense
        fallback={
          <p className="mx-auto max-w-5xl px-6 py-20 text-sm theme-muted">
            Loading certificate...
          </p>
        }
      >
        <CertificateDetails searchParams={searchParams} />
      </Suspense>
    </ThemeShell>
  );
}

async function CertificateDetails({
  searchParams,
}: CertificateDetailPageProps) {
  const params = await searchParams;
  const certificateId = Array.isArray(params.id) ? params.id[0] : params.id;
  if (!certificateId) notFound();

  let certificate: Awaited<ReturnType<typeof getCertificate>>;

  try {
    certificate = await getCertificate(certificateId);
  } catch (error) {
    console.error("Failed to fetch certificate details:", error);
    return (
      <div className="mx-auto max-w-5xl px-6 py-20 text-sm theme-muted">
        <p>Sertifikat belum dapat dimuat.</p>
        <Link
          href="/certificate"
          className="mt-5 inline-flex theme-accent-text"
        >
          Kembali ke semua sertifikat
        </Link>
      </div>
    );
  }

  const title = certificate.certificate_name || "Certificate title";
  const obtainedDate = formatCertificateDate(certificate.date_obtained);

  return (
    <article className="mx-auto max-w-5xl px-6 pb-20 sm:px-10 sm:pb-28">
      <a
        href="/certificate"
        className="mt-3 inline-flex items-center justify-center rounded-full border theme-border bg-(--tertier-soft) px-6 py-2.5 text-sm font-medium text-(--tertier) shadow-lg transition hover:-translate-y-1 hover:scale-105 hover:text-(--border) theme-action-hover"
        title="View all certificates"
      >
        <b>Back</b>
      </a>
      <div className="mt-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <h1 className="line-clamp-2 max-w-3xl text-4xl font-semibold tracking-tighter sm:text-6xl">
          {title}
        </h1>
        {certificate.category && (
          <p className="shrink-0 rounded-full border border-[#82916b] bg-[#82916b]/30 px-4 py-2 text-md font-semibold theme-accent-text w-fit">
            {certificate.category}
          </p>
        )}
      </div>

      {certificate.image_url ? (
        <ProjectImage
          imageUrl={certificate.image_url}
          alt={`Foto sertifikat ${title}`}
          className="mt-10 aspect-video rounded-2xl theme-soft p-5 shadow-lg"
        />
      ) : (
        <div className="mt-10 flex aspect-video items-center justify-center rounded-2xl theme-soft text-sm theme-subtle shadow-lg">
          Certificate image unavailable
        </div>
      )}

      <div className="mt-10 border-t theme-border pt-8">
        <p className="mb-4 text-2xl font-bold uppercase sm:text-4xl">
          About Certificate
        </p>
        <div className="flex flex-col gap-5 md:gap-4 md:flex md:flex-row">
          <div className="flex-2">
            <p className="mt-1 text-sm font-semibold tracking-wider theme-muted">
              {obtainedDate || "Date not provided"}
            </p>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="theme-subtle">Organizer</dt>
                <dd className="mt-1 font-medium">
                  {certificate.certificate_authority || "Not provided"}
                </dd>
              </div>
              <div>
                <dt className="theme-subtle">Category</dt>
                <dd className="mt-1 font-medium">
                  {certificate.category || "Not provided"}
                </dd>
              </div>
            </dl>
            {certificate.credential_url && (
              <a
                href={certificate.credential_url}
                target="_blank"
                rel="noreferrer"
                className={`mt-6 inline-flex items-end gap-2 rounded-xl px-4 py-2 transition theme-border theme-action-hover hover:-translate-y-1 text-(--action) hover:text-(--soft) shadow-lg`}
              >
                <p className="text-sm font-semibold">See Credential</p>
              </a>
            )}
          </div>
          <div className="flex-4">
            <h2 className="text-2xl font-bold">Description</h2>
            <p className="mt-4 text-base leading-8 text-justify theme-muted">
              This certificate given by{" "}
              {certificate.certificate_authority || "organizer"}
              {certificate.category
                ? ` for ${certificate.category} field.`
                : "."}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
