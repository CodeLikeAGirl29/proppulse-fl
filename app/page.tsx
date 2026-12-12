"use client";

import React, { useMemo, useState } from "react";
import { DealInput, DealInputSchema } from "../lib/schemas/deal";
import { buildDealTimeline } from "../lib/domain/farbar";
import { calculateSellerNetSheet } from "../lib/domain/netsheet";
import {
  ChecklistItem,
  DEAL_PRESETS,
  DEFAULT_FORM,
  DealPresetKey,
  INITIAL_CHECKLIST,
} from "../lib/deal-defaults";
import { formatCurrency, formatLongDate, formatPlainDate } from "../lib/format";
import { TermsForm } from "../components/terms-form";
import { ContractCalendar, NumberedMilestone } from "../components/contract-calendar";
import { NetSheet } from "../components/net-sheet";
import { ClosingChecklist } from "../components/closing-checklist";
import { NewDealModal } from "../components/new-deal-modal";

type FieldErrors = Partial<Record<keyof DealInput, string>>;

function splitAddress(address: string): [string, string] {
  const trimmed = address.trim();
  const comma = trimmed.indexOf(",");
  if (comma === -1) return [trimmed, ""];
  return [trimmed.slice(0, comma).trim(), trimmed.slice(comma + 1).trim()];
}

function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <svg
        aria-hidden="true"
        viewBox="0 0 28 28"
        className="h-7 w-7"
        fill="none"
      >
        <rect x="1" y="3" width="26" height="24" rx="4" fill="#0E6B6A" />
        <rect x="1" y="3" width="26" height="7" rx="4" fill="#0A4F4E" />
        <rect x="1" y="7" width="26" height="3" fill="#0A4F4E" />
        <rect x="7" y="1" width="2.5" height="5" rx="1.25" fill="#0F2A2E" />
        <rect x="18.5" y="1" width="2.5" height="5" rx="1.25" fill="#0F2A2E" />
        <path
          d="M5 19.5c2.2-2.4 4.4-2.4 6.6 0s4.4 2.4 6.6 0 4.4-2.4 4.8-1.2"
          stroke="#DDEFEC"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-[17px] font-bold tracking-[-0.01em]">
        PropPulse <span className="font-normal text-ink-soft">FL</span>
      </span>
    </span>
  );
}

export default function PropPulseDashboard() {
  const [form, setForm] = useState<DealInput>(DEFAULT_FORM);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(INITIAL_CHECKLIST);
  const [activePreset, setActivePreset] = useState<DealPresetKey | null>(null);
  const [dealModalOpen, setDealModalOpen] = useState(false);

  const validation = useMemo(() => DealInputSchema.safeParse(form), [form]);

  const fieldErrors = useMemo<FieldErrors>(() => {
    if (validation.success) return {};
    const errors: FieldErrors = {};
    for (const issue of validation.error.issues) {
      const key = issue.path[0] as keyof DealInput | undefined;
      if (key && !errors[key]) errors[key] = issue.message;
    }
    return errors;
  }, [validation]);

  const milestones = useMemo<NumberedMilestone[]>(() => {
    if (!validation.success) return [];
    const isCash = validation.data.loanApprovalDays === 0;
    return buildDealTimeline(validation.data)
      .filter((m) => !(isCash && m.id === "loan"))
      .sort((a, b) => a.adjustedDate.localeCompare(b.adjustedDate))
      .map((m, i) => ({ ...m, number: i + 1 }));
  }, [validation]);

  const netSheet = useMemo(() => {
    if (!validation.success) return null;
    return calculateSellerNetSheet(validation.data);
  }, [validation]);

  const updateForm = (patch: Partial<DealInput>, clearsPreset = false) => {
    if (clearsPreset) setActivePreset(null);
    setForm((prev) => ({ ...prev, ...patch }));
  };

  const applyPreset = (key: DealPresetKey) => {
    setActivePreset(key);
    setForm((prev) => ({ ...prev, ...DEAL_PRESETS[key].patch }));
  };

  const toggleChecklistItem = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    );
  };

  // "Reset deal" opens the questions; answering them starts a fresh deal.
  const startNewDeal = (deal: DealInput, preset: DealPresetKey | null) => {
    setForm(deal);
    setChecklist(INITIAL_CHECKLIST);
    setActivePreset(preset);
    setDealModalOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const [street, cityLine] = splitAddress(form.propertyAddress);
  const closing = milestones.find((m) => m.id === "closing");
  const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(form.effectiveDate);

  return (
    <div className="min-h-screen">
      <header className="border-b border-rule bg-paper">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Wordmark />
          <button
            type="button"
            onClick={() => setDealModalOpen(true)}
            aria-haspopup="dialog"
            className="rounded-md border border-rule-strong bg-paper px-3.5 py-1.5 text-[14px] font-medium text-ink transition-colors hover:border-gulf hover:text-gulf-deep"
          >
            Reset deal
          </button>
        </div>
      </header>

      <NewDealModal
        open={dealModalOpen}
        onClose={() => setDealModalOpen(false)}
        onSubmit={startNewDeal}
      />

      <main className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        {/* The property leads, the way it would on a listing sheet */}
        <section aria-label="Deal summary" className="pb-8 pt-10 sm:pt-14">
          <h1 className="max-w-[22ch] text-balance font-serif text-[32px] font-normal leading-[1.08] tracking-[-0.015em] text-ink sm:text-[48px]">
            {street || "Add a property address"}
          </h1>
          {cityLine && (
            <p className="mt-1.5 font-serif text-[20px] leading-snug text-ink-soft sm:text-[24px]">
              {cityLine}
            </p>
          )}

          <dl className="mt-7 grid max-w-3xl grid-cols-1 gap-y-4 border-t border-rule pt-5 sm:grid-cols-3 sm:gap-x-8">
            <div>
              <dt className="text-[13px] text-ink-soft">Under contract at</dt>
              <dd className="mt-0.5 text-[20px] font-semibold tabular-nums">
                {formatCurrency(form.purchasePrice)}
              </dd>
              <dd className="text-[13px] text-ink-soft">
                {isValidDate ? `Effective ${formatPlainDate(form.effectiveDate)}` : "No effective date"}
              </dd>
            </div>
            <div>
              <dt className="text-[13px] text-ink-soft">Closes</dt>
              <dd className="mt-0.5 text-[20px] font-semibold tabular-nums">
                {closing ? formatLongDate(closing.adjustedDate) : "Not set"}
              </dd>
              {closing?.rolledOver && (
                <dd className="text-[13px] text-buoy-ink">
                  Moved off a non-business day
                </dd>
              )}
            </div>
            <div>
              <dt className="text-[13px] text-ink-soft">Seller nets about</dt>
              <dd
                className={`mt-0.5 text-[20px] font-semibold tabular-nums ${
                  netSheet && netSheet.estimatedNet < 0 ? "text-alert" : "text-gulf-deep"
                }`}
              >
                {netSheet ? formatCurrency(netSheet.estimatedNet) : "Not available"}
              </dd>
              {netSheet && (
                <dd className="text-[13px] text-ink-soft">
                  After {formatCurrency(netSheet.totalCosts)} in costs and the payoff
                </dd>
              )}
            </div>
          </dl>
        </section>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-8">
          <div className="lg:sticky lg:top-6">
            <TermsForm
              form={form}
              errors={fieldErrors}
              activePreset={activePreset}
              onChange={updateForm}
              onPreset={applyPreset}
            />
          </div>

          <div className="space-y-6">
            <ContractCalendar
              effectiveDate={form.effectiveDate}
              milestones={milestones}
            />
            <NetSheet sheet={netSheet} commissionRate={form.commissionRate} />
            <ClosingChecklist items={checklist} onToggle={toggleChecklistItem} />
          </div>
        </div>
      </main>

      <footer className="border-t border-rule">
        <div className="mx-auto max-w-6xl px-5 py-6 text-[13px] leading-relaxed text-ink-soft sm:px-8">
          Deadlines follow FAR/BAR calendar-day counting and roll weekends and fixed
          federal holidays to the next business day. Always check dates against the
          signed contract.
        </div>
      </footer>
    </div>
  );
}
