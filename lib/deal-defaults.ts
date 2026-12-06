import { DealInput } from "./schemas/deal";

export type ChecklistCategory = "Compliance" | "Title & HOA" | "Financing";

export interface ChecklistItem {
  id: string;
  label: string;
  category: ChecklistCategory;
  completed: boolean;
}

export type DealPresetKey = "standard-30" | "cash-21" | "extended-45";

export const DEAL_PRESETS: Record<
  DealPresetKey,
  {
    label: string;
    detail: string;
    patch: Pick<DealInput, "inspectionDays" | "loanApprovalDays" | "closingDays">;
  }
> = {
  "standard-30": {
    label: "30-day financed",
    detail: "Inspection 15, loan 21, closing 30 days",
    patch: { inspectionDays: 15, loanApprovalDays: 21, closingDays: 30 },
  },
  "cash-21": {
    label: "Cash",
    detail: "Inspection 10, closing 21 days, no loan",
    patch: { inspectionDays: 10, loanApprovalDays: 0, closingDays: 21 },
  },
  "extended-45": {
    label: "45-day financed",
    detail: "Inspection 15, loan 30, closing 45 days",
    patch: { inspectionDays: 15, loanApprovalDays: 30, closingDays: 45 },
  },
};

export const INITIAL_CHECKLIST: ChecklistItem[] = [
  {
    id: "escrow",
    label: "Confirm the initial escrow deposit was received within 3 business days",
    category: "Compliance",
    completed: true,
  },
  {
    id: "hoa-docs",
    label: "Deliver HOA or condo governing documents and the seller disclosure",
    category: "Title & HOA",
    completed: false,
  },
  {
    id: "municipal-lien",
    label: "Order the municipal lien search and estoppel letter",
    category: "Title & HOA",
    completed: false,
  },
  {
    id: "appraisal",
    label: "Confirm the lender ordered the appraisal and track the loan commitment",
    category: "Financing",
    completed: false,
  },
];

export const DEFAULT_FORM: DealInput = {
  propertyAddress: "412 Miracle Strip Pkwy SE, Fort Walton Beach, FL 32548",
  purchasePrice: 465000,
  effectiveDate: "2026-12-07",
  inspectionDays: 15,
  loanApprovalDays: 30,
  closingDays: 45,
  hasHoa: true,
  commissionRate: 0.06,
  mortgagePayoff: 210000,
};

/** Short names used inside calendar cells. */
export const MILESTONE_SHORT_LABELS: Record<string, string> = {
  inspection: "Inspection",
  hoa: "HOA docs",
  loan: "Loan",
  closing: "Closing",
};
