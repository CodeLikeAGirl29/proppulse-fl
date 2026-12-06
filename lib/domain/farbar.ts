import { DealInput, Milestone } from "../schemas/deal";

const FIXED_HOLIDAYS = new Set([
  "01-01", // New Year's Day
  "06-19", // Juneteenth
  "07-04", // Independence Day
  "11-11", // Veterans Day
  "12-25", // Christmas Day
]);

function parseUtcDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatUtcDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** True when the date falls on one of the fixed federal holidays we observe. */
export function isFixedHoliday(date: Date): boolean {
  return FIXED_HOLIDAYS.has(formatUtcDate(date).slice(5));
}

export function isNonBusinessDay(date: Date): boolean {
  const day = date.getUTCDay();
  if (day === 0 || day === 6) return true;
  return isFixedHoliday(date);
}

export function addFarBarDays(
  effectiveIso: string,
  calendarDays: number
): {
  rawDate: string;
  adjustedDate: string;
  rolledOver: boolean;
} {
  const base = parseUtcDate(effectiveIso);
  base.setUTCDate(base.getUTCDate() + calendarDays);
  const rawDate = formatUtcDate(base);

  const adjusted = new Date(base.getTime());
  while (isNonBusinessDay(adjusted)) {
    adjusted.setUTCDate(adjusted.getUTCDate() + 1);
  }

  const adjustedDate = formatUtcDate(adjusted);
  return {
    rawDate,
    adjustedDate,
    rolledOver: rawDate !== adjustedDate,
  };
}

export function buildDealTimeline(input: DealInput): Milestone[] {
  const specs = [
    {
      id: "inspection",
      label: "Inspection Period Ends",
      days: input.inspectionDays,
    },
    ...(input.hasHoa
      ? [{ id: "hoa", label: "HOA/Condo Disclosure Review", days: 3 }]
      : []),
    {
      id: "loan",
      label: "Loan Approval Commitment",
      days: input.loanApprovalDays,
    },
    { id: "closing", label: "Target Closing Date", days: input.closingDays },
  ];

  return specs.map((spec) => {
    const result = addFarBarDays(input.effectiveDate, spec.days);
    return {
      id: spec.id,
      label: spec.label,
      ...result,
    };
  });
}
