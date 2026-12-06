import { NextResponse } from "next/server";
import { DealInputSchema } from "../../../lib/schemas/deal";
import { buildDealTimeline } from "../../../lib/domain/farbar";
import { calculateSellerNetSheet } from "../../../lib/domain/netsheet";

/**
 * POST /api/deals
 * Send the contract terms as JSON. Returns the deadlines and the seller net sheet.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Send the deal as a JSON body." },
      { status: 400 }
    );
  }

  const parsed = DealInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Some deal fields are missing or invalid.",
        issues: parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 422 }
    );
  }

  return NextResponse.json({
    timeline: buildDealTimeline(parsed.data),
    netSheet: calculateSellerNetSheet(parsed.data),
  });
}
