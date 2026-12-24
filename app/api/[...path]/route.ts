const resources = new Set(["projects", "certificates", "personal-data"]);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  if (
    !resources.has(path[0]) ||
    path.length > 2 ||
    (path[1] !== undefined && !/^\d+$/.test(path[1]))
  ) {
    return Response.json({ error: "API data unavailable" }, { status: 404 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!baseUrl) {
    return Response.json({ error: "API data unavailable" }, { status: 503 });
  }

  try {
    const response = await fetch(`${baseUrl}/${path.join("/")}`, {
      method: "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      return Response.json(
        { error: "API data unavailable" },
        { status: response.status },
      );
    }
    return Response.json(await response.json());
  } catch {
    return Response.json({ error: "API data unavailable" }, { status: 502 });
  }
}
