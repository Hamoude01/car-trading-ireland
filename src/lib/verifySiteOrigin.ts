import { verifyRequestOrigin } from "@netlify/identity";

export function verifySiteOrigin(request: Request) {
  const urls = [request.url, process.env.URL, process.env.DEPLOY_PRIME_URL, process.env.DEPLOY_URL];
  if (process.env.NODE_ENV === "development") urls.push("http://localhost:8889");
  const allowedOrigins = urls.flatMap((url) => {
    if (!url) return [];
    try {
      return [new URL(url).origin];
    } catch {
      return [];
    }
  });
  verifyRequestOrigin(request, { allowedOrigins });
}
