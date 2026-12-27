import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import ThemeShell from "@/app/components/theme-shell";
import { getCertificates } from "@/lib/database";
import { formatCertificateDate } from "@/lib/portfolio-content";

export default function CertificatesPage() {
  return (
    <ThemeShell currentPage="Certificates">
      <section className="mx-auto max-w-6xl px-6 pb-20 pt-5 sm:px-10 sm:pb-28">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h1 className="text-4xl font-semibold tracking-tighter sm:text-6xl">
            Certificates
          </h1>
          <p className="max-w-md text-sm leading-6 theme-muted mr-2">
            Courses and competition I&apos;ve completed.
          </p>
        </div>
        <Suspense
          fallback={
            <CertificateListMessage>
              Loading certificates...
            </CertificateListMessage>
          }
        >
          <CertificateCards />
        </Suspense>
      </section>
    </ThemeShell>
  );
}

function CertificateListMessage({ children }: { children: ReactNode }) {
  return (
    <p
      className="mt-10 rounded-2xl border theme-border p-6 text-sm theme-muted"
      role="status"
    >
      {children}
    </p>
  );
}

async function CertificateCards() {
  let certificates: Awaited<ReturnType<typeof getCertificates>>;

  try {
    certificates = await getCertificates();
  } catch (error) {
    console.error("Failed to fetch certificates:", error);
    return (
      <CertificateListMessage>Certificates can't load.</CertificateListMessage>
    );
  }

  if (certificates.length === 0) {
    return (
      <CertificateListMessage>
        There are no certificates yet to show.
      </CertificateListMessage>
    );
  }

  return (
    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {certificates.map((certificate, index) => {
        const title = certificate.certificate_name || "Certificate title";

        return (
          <Link
            key={certificate.id ?? `certificate-${index}`}
            href={`/certificate/detail-certificate?id=${encodeURIComponent(String(certificate.id))}`}
            className="group overflow-hidden rounded-2xl shadow-lg theme-surface transition duration-300 hover:-translate-y-1 hover:shadow-none"
          >
            <div
              role="img"
              aria-label={`Foto ${title}`}
              className="relative flex aspect-4/3 items-end overflow-hidden theme-soft p-5"
              style={{
                backgroundImage: certificate.image_url
                  ? `linear-gradient(180deg, transparent 42%, rgb(20 24 18 / 42%)), url("${certificate.image_url}")`
                  : undefined,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <div className="pointer-events-none absolute inset-0 bg-black/0 transition duration-300 group-hover:bg-black/45" />
              {certificate.category ? (
                <span className="absolute left-3 bottom-3 rounded-full bg-(--tertier-soft) px-3 py-2 text-[10px] font-semibold tracking-wider text-(--tertier) backdrop-blur">
                  {certificate.category}
                </span>
              ) : !certificate.image_url ? (
                <span className="text-xs theme-subtle">
                  Certificate image unavailable
                </span>
              ) : null}
            </div>
            <div className="p-5">
              <h2 className="text-lg font-bold tracking-tight line-clamp-1">
                {title}
              </h2>
              <div className="mt-2 flex flex-row justify-start items-center gap-2">
                <p className="line-clamp-1 text-sm leading-6 theme-muted font-bold">
                  {certificate.certificate_authority || null}
                </p>
                <span // garis
                  aria-hidden="true"
                  className="h-px w-4 theme-accent"
                />
                <span className="theme-muted text-sm">
                  {formatCertificateDate(certificate.date_obtained) || null}
                </span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
