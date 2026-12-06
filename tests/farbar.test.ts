import { describe, expect, it } from "vitest";
import { addFarBarDays, buildDealTimeline } from "../lib/domain/farbar";
import { calculateSellerNetSheet } from "../lib/domain/netsheet";

describe("FAR/BAR Deadline Engine", () => {
  it("rolls Saturday deadlines forward to Monday", () => {
    // 2026-12-04 + 15 days = 2026-12-19 (Saturday) -> rolls to Monday 2026-12-21
    const result = addFarBarDays("2026-12-04", 15);
    expect(result.rawDate).toBe("2026-12-19");
    expect(result.adjustedDate).toBe("2026-12-21");
    expect(result.rolledOver).toBe(true);
  });

  it("rolls July 4th holiday deadlines to the next business day", () => {
    // 2026-06-19 + 15 days = 2026-07-04 (Saturday + July 4) -> 2026-07-06
    const result = addFarBarDays("2026-06-19", 15);
    expect(result.adjustedDate).toBe("2026-07-06");
  });

  it("includes HOA milestone only when hasHoa is true", () => {
    const timeline = buildDealTimeline({
      propertyAddress: "100 Miracle Strip Pkwy, Fort Walton Beach, FL",
      purchasePrice: 450000,
      effectiveDate: "2026-12-07",
      inspectionDays: 10,
      loanApprovalDays: 30,
      closingDays: 45,
      hasHoa: true,
      commissionRate: 0.06,
      mortgagePayoff: 200000,
    });
    expect(timeline.some((m) => m.id === "hoa")).toBe(true);
  });
});

describe("Florida Seller Net Sheet", () => {
  it("computes FL doc stamps and promulgated title rates accurately", () => {
    const net = calculateSellerNetSheet({
      propertyAddress: "250 Okaloosa Blvd, Fort Walton Beach, FL",
      purchasePrice: 400000,
      effectiveDate: "2026-12-07",
      inspectionDays: 15,
      loanApprovalDays: 30,
      closingDays: 45,
      hasHoa: false,
      commissionRate: 0.06,
      mortgagePayoff: 150000,
    });
    expect(net.docStamps).toBe(2800);
    expect(net.titleInsurance).toBe(2075);
    expect(net.estimatedNet).toBe(221125);
  });
});
