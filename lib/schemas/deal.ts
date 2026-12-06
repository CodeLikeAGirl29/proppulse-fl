import { z } from "zod";

export const DealInputSchema = z.object({
  propertyAddress: z.string().min(5, "Enter a valid Florida property address"),
  purchasePrice: z.number().positive("Purchase price must be greater than $0"),
  effectiveDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
  inspectionDays: z.number().int().min(0).max(60).default(15),
  loanApprovalDays: z.number().int().min(0).max(90).default(30),
  closingDays: z.number().int().min(1).max(180).default(45),
  hasHoa: z.boolean().default(false),
  commissionRate: z.number().min(0).max(0.15).default(0.06),
  mortgagePayoff: z.number().min(0).default(0),
});

export type DealInput = z.infer<typeof DealInputSchema>;

export interface Milestone {
  id: string;
  label: string;
  rawDate: string;
  adjustedDate: string;
  rolledOver: boolean;
}
