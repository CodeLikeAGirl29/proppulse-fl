import { DealInput } from "../schemas/deal";

export function calculateFloridaTitlePremium(price: number): number {
  if (price <= 0) return 0;
  const firstTier = Math.min(price, 100_000);
  const secondTier = Math.max(0, price - 100_000);
  return Number(
    ((firstTier / 1000) * 5.75 + (secondTier / 1000) * 5.0).toFixed(2)
  );
}

export function calculateFloridaDocStamps(price: number): number {
  const hundreds = Math.ceil(price / 100);
  return Number((hundreds * 0.7).toFixed(2));
}

export function calculateSellerNetSheet(input: DealInput) {
  const commission = Number(
    (input.purchasePrice * input.commissionRate).toFixed(2)
  );
  const docStamps = calculateFloridaDocStamps(input.purchasePrice);
  const titleInsurance = calculateFloridaTitlePremium(input.purchasePrice);
  const totalCosts = Number(
    (commission + docStamps + titleInsurance).toFixed(2)
  );
  const estimatedNet = Number(
    (input.purchasePrice - totalCosts - input.mortgagePayoff).toFixed(2)
  );

  return {
    purchasePrice: input.purchasePrice,
    commission,
    docStamps,
    titleInsurance,
    mortgagePayoff: input.mortgagePayoff,
    totalCosts,
    estimatedNet,
  };
}
