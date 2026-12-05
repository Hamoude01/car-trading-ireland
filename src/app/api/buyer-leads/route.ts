import { getIdentityConfig, getUser } from "@netlify/identity";
import { cookies } from "next/headers";
import { desc, eq } from "drizzle-orm";
import { getDatabase } from "../../../../db";
import { buyerLeads } from "../../../../db/schema";
import { DEALER_EMAIL } from "@/lib/dealerContact";
import { verifySiteOrigin } from "@/lib/verifySiteOrigin";

const headers = { "Cache-Control": "private, no-store" };

async function hasInboxAccess() {
  const cookie = (await cookies()).get("nf_jwt");
  if (!cookie) return false;

  const user = await getUser();
  if (user?.confirmedAt && user.confirmationSentAt && user.email?.toLowerCase() === DEALER_EMAIL) return true;

  const identityUrl = getIdentityConfig()?.url ?? new URL("/.netlify/identity", process.env.URL || "https://hamoudecartrade.ie").href;
  const response = await fetch(`${identityUrl.replace(/\/$/, "")}/user`, {
    headers: { Authorization: `Bearer ${cookie.value}` },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) return false;
  const account: { email?: string; confirmed_at?: string; confirmation_sent_at?: string } = await response.json();
  return Boolean(account.confirmed_at && account.confirmation_sent_at && account.email?.toLowerCase() === DEALER_EMAIL);
}

export async function GET() {
  try {
    if (!await hasInboxAccess()) return Response.json({ error: "Sign in to view buyer enquiries." }, { status: 401, headers });
    const leads = await getDatabase().select().from(buyerLeads).orderBy(desc(buyerLeads.createdAt)).limit(100);
    return Response.json({ leads }, { headers });
  } catch {
    return Response.json({ error: "The buyer inbox is temporarily unavailable." }, { status: 503, headers });
  }
}

export async function DELETE(request: Request) {
  try {
    verifySiteOrigin(request);
  } catch {
    return Response.json({ error: "Invalid origin." }, { status: 403, headers });
  }

  try {
    if (!await hasInboxAccess()) return Response.json({ error: "Sign in to manage buyer enquiries." }, { status: 401, headers });
    const id = new URL(request.url).searchParams.get("id") || "";
    if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) {
      return Response.json({ error: "Invalid enquiry." }, { status: 400, headers });
    }
    await getDatabase().delete(buyerLeads).where(eq(buyerLeads.id, id));
    return new Response(null, { status: 204, headers });
  } catch {
    return Response.json({ error: "The enquiry could not be deleted." }, { status: 503, headers });
  }
}
