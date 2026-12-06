import React from "react";
import { calculateSellerNetSheet } from "../lib/domain/netsheet";
import { formatCurrency } from "../lib/format";

type NetSheetData = ReturnType<typeof calculateSellerNetSheet>;

interface NetSheetProps {
  sheet: NetSheetData | null;
  commissionRate: number;
}

function pct(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.max(0, (part / whole) * 100);
}

function formatPct(value: number): string {
  return `${value < 1 && value > 0 ? value.toFixed(1) : Math.round(value)}%`;
}

export function NetSheet({ sheet, commissionRate }: NetSheetProps) {
  if (!sheet) {
    return (
      <section
        aria-labelledby="net-heading"
        className="rounded-[10px] border border-rule bg-paper px-5 py-10 text-center"
      >
        <h2 id="net-heading" className="text-[17px] font-semibold">
          Seller net sheet
        </h2>
        <p className="mx-auto mt-1 max-w-sm text-[14px] text-ink-soft">
          The estimate appears once the contract terms are complete.
        </p>
      </section>
    );
  }

  const closingCosts = sheet.docStamps + sheet.titleInsurance;
  const shortfall = sheet.estimatedNet < 0 ? Math.abs(sheet.estimatedNet) : 0;

  const segments = [
    {
      key: "payoff",
      label: "Mortgage payoff",
      amount: sheet.mortgagePayoff,
      swatch: "bg-slate",
    },
    {
      key: "commission",
      label: "Commission",
      amount: sheet.commission,
      swatch: "bg-seagrass",
    },
    {
      key: "costs",
      label: "Stamps and title",
      amount: closingCosts,
      swatch: "bg-sandbar",
    },
    {
      key: "net",
      label: "Seller keeps",
      amount: Math.max(0, sheet.estimatedNet),
      swatch: "bg-gulf",
    },
  ];
  const barTotal = segments.reduce((sum, s) => sum + s.amount, 0);

  const ledger = [
    {
      label: `Brokerage commission (${Number((commissionRate * 100).toFixed(2))}%)`,
      amount: sheet.commission,
    },
    {
      label: "Documentary stamp tax on the deed",
      note: "$0.70 per $100 of the price",
      amount: sheet.docStamps,
    },
    {
      label: "Owner's title insurance",
      note: "Florida promulgated rate",
      amount: sheet.titleInsurance,
    },
    { label: "Mortgage payoff", amount: sheet.mortgagePayoff },
  ];

  return (
    <section aria-labelledby="net-heading" className="rounded-[10px] border border-rule bg-paper">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 pt-4">
        <h2 id="net-heading" className="text-[17px] font-semibold">
          Seller net sheet
        </h2>
        <p className="text-[14px] text-ink-soft">
          Seller keeps {formatPct(pct(Math.max(0, sheet.estimatedNet), sheet.purchasePrice))} of the price
        </p>
      </div>

      {/* Where the price goes */}
      <div className="px-5 pt-4">
        <div
          role="img"
          aria-label={segments
            .map((s) => `${s.label} ${formatCurrency(s.amount)}`)
            .join(", ")}
          className="flex h-3 w-full gap-[2px] overflow-hidden rounded-[3px] bg-shell"
        >
          {segments.map((s) =>
            s.amount > 0 ? (
              <div
                key={s.key}
                className={`${s.swatch} h-full transition-[width] duration-300`}
                style={{ width: `${pct(s.amount, barTotal)}%` }}
              />
            ) : null,
          )}
        </div>
        <ul className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13px] sm:grid-cols-4">
          {segments.map((s) => (
            <li key={s.key} className="flex items-baseline gap-2">
              <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 translate-y-[1px] rounded-[2px] ${s.swatch}`} />
              <span className="text-ink-soft">
                {s.label}{" "}
                <span className="tabular-nums text-ink">
                  {formatPct(pct(s.amount, barTotal))}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Settlement-style ledger */}
      <table className="mt-5 w-full border-t border-rule text-[15px]">
        <caption className="sr-only">Estimated seller proceeds</caption>
        <tbody>
          <tr className="border-b border-rule">
            <th scope="row" className="px-5 py-3 text-left font-medium">
              Sale price
            </th>
            <td className="px-5 py-3 text-right font-medium tabular-nums">
              {formatCurrency(sheet.purchasePrice)}
            </td>
          </tr>
          {ledger.map((row) => (
            <tr key={row.label} className="border-b border-rule">
              <th scope="row" className="px-5 py-3 text-left font-normal">
                <span className="block">{row.label}</span>
                {row.note && (
                  <span className="block text-[13px] text-ink-soft">{row.note}</span>
                )}
              </th>
              <td className="px-5 py-3 text-right align-top tabular-nums text-ink-soft">
                −{formatCurrency(row.amount)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" className="px-5 pb-1 pt-4 text-left align-bottom font-semibold">
              Estimated net to seller
            </th>
            <td
              className={`px-5 pb-1 pt-4 text-right font-serif text-[30px] font-medium leading-none tabular-nums ${
                shortfall ? "text-alert" : "text-gulf-deep"
              }`}
            >
              {formatCurrency(sheet.estimatedNet)}
            </td>
          </tr>
        </tfoot>
      </table>

      {shortfall > 0 && (
        <p className="mx-5 mt-3 rounded-md bg-alert-soft px-3 py-2.5 text-[14px] leading-snug text-alert">
          The payoff and closing costs are {formatCurrency(shortfall)} more than the
          sale price. The seller would need to bring that amount to closing.
        </p>
      )}

      <p className="px-5 pb-4 pt-3 text-[13px] leading-snug text-ink-faint">
        Estimate only. Prorated taxes, HOA estoppel fees and other seller credits are
        not included. Confirm final figures with the title company.
      </p>
    </section>
  );
}
