import type { Certificate, PersonalData, Project } from "./portfolio-content";

type ApiProject = {
  id: string;
  projectName: string | null;
  category: string | null;
  description: string | null;
  githubRepositoryUrl: string | null;
  startDate: string | null;
  finishedDate: string | null;
  images: {
    id: string;
    idProject: string | null;
    imageName: string | null;
    imageUrl: string | null;
    sort: string | null;
  }[];
};

type ApiCertificate = {
  id: string;
  certificateName: string | null;
  category: string | null;
  certificateAuthority: string | null;
  dateObtained: string | null;
  credentialUrl: string | null;
  images: {
    id: string;
    idCertificate: string | null;
    imageName: string | null;
    imageUrl: string | null;
    sort: string | null;
  }[];
};

type ApiPersonalData = {
  id: string;
  updatedAt: string;
  fullName: string;
  shortName: string;
  familyName: string | null;
  age: number;
  currentJob: string;
  jobDescription: string;
  cityOfDomicile: string;
  currentInstitution: string | null;
  universityMajor: string | null;
  currentStatus: string | null;
  imagePath: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
  instagramUrl: string | null;
};

async function get<T>(path: string): Promise<T> {
  const isBrowser = typeof window !== "undefined";
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!isBrowser && !baseUrl)
    throw new Error("API URL is not configured");

  const response = await fetch(
    isBrowser ? `/api${path}` : `${baseUrl}${path}`,
    {
      method: "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    },
  );
  if (!response.ok)
    throw new Error(`API returned ${response.status}`);
  return (await response.json()) as T;
}

function sortedImages<
  T extends { sort: string | null; imageUrl: string | null },
>(images: T[]) {
  return [...images]
    .filter((image) => image.imageUrl)
    .sort((a, b) => Number(a.sort ?? 0) - Number(b.sort ?? 0));
}

function mapProject(project: ApiProject): Project {
  return {
    id: project.id,
    project_name: project.projectName,
    category: project.category,
    description: project.description,
    github_repository_url: project.githubRepositoryUrl,
    start_date: project.startDate,
    finished_date: project.finishedDate,
    project_images: sortedImages(project.images).map((image) => ({
      id: image.id,
      id_project: image.idProject,
      image_name: image.imageName,
      image_url: image.imageUrl,
      sort: image.sort === null ? null : Number(image.sort),
    })),
  };
}

function mapCertificate(certificate: ApiCertificate): Certificate {
  return {
    id: certificate.id,
    certificate_name: certificate.certificateName,
    category: certificate.category,
    certificate_authority: certificate.certificateAuthority,
    date_obtained: certificate.dateObtained,
    credential_url: certificate.credentialUrl,
    image_url: sortedImages(certificate.images)[0]?.imageUrl ?? null,
  };
}

export async function getPersonalData(): Promise<PersonalData | null> {
  const records = await get<ApiPersonalData[]>("/personal-data");
  const data = records.at(-1);
  if (!data) return null;

  return {
    id: data.id,
    updated_at: data.updatedAt,
    full_name: data.fullName,
    short_name: data.shortName,
    family_name: data.familyName,
    age: data.age,
    current_job: data.currentJob,
    job_description: data.jobDescription,
    city_of_domicile: data.cityOfDomicile,
    current_institution: data.currentInstitution,
    university_major: data.universityMajor,
    current_status: data.currentStatus,
    image_path: data.imagePath,
    linkedin_url: data.linkedinUrl,
    github_url: data.githubUrl,
    instagram_url: data.instagramUrl,
  };
}

export async function getProjects(): Promise<Project[]> {
  const projects = await get<ApiProject[]>("/projects");
  return projects.map(mapProject);
}

export async function getProject(id: string): Promise<Project> {
  const project = await get<ApiProject>(`/projects/${encodeURIComponent(id)}`);
  return mapProject(project);
}

export async function getCertificates(): Promise<Certificate[]> {
  const certificates = await get<ApiCertificate[]>("/certificates");
  return certificates.map(mapCertificate);
}

export async function getCertificate(id: string): Promise<Certificate> {
  const certificate = await get<ApiCertificate>(
    `/certificates/${encodeURIComponent(id)}`,
  );
  return mapCertificate(certificate);
}
