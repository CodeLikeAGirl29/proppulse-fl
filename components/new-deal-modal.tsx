"use client";

import React, { useEffect, useRef, useState } from "react";
import { DealInput, DealInputSchema } from "../lib/schemas/deal";
import {
  DEAL_PRESETS,
  DEFAULT_FORM,
  DealPresetKey,
} from "../lib/deal-defaults";

interface NewDealModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (deal: DealInput, preset: DealPresetKey | null) => void;
}

type FieldErrors = Partial<Record<keyof DealInput, string>>;

interface Draft {
  propertyAddress: string;
  purchasePrice: string;
  mortgagePayoff: string;
  commissionPct: string;
  effectiveDate: string;
  inspectionDays: string;
  loanApprovalDays: string;
  closingDays: string;
  hasHoa: boolean;
}

const GRADIENT =
  "bg-[linear-gradient(135deg,#0e6b6a_0%,#a9c9c3_48%,#d98e04_100%)]";

const inputBase =
  "h-11 w-full rounded-lg border bg-paper text-[15px] text-ink tabular-nums placeholder:text-ink-faint transition-colors focus:outline-none focus:border-gulf focus:ring-4 focus:ring-gulf/15";

function inputClass(hasError: boolean, extra = "") {
  return `${inputBase} ${hasError ? "border-alert" : "border-rule-strong"} ${extra}`;
}

function todayLocal(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function digitsOnly(value: string): string {
  return value.replace(/[^\d]/g, "");
}

function formatThousands(value: string): string {
  if (!value) return "";
  return Number(value).toLocaleString("en-US");
}

function blankDraft(): Draft {
  const preset = DEAL_PRESETS["standard-30"].patch;
  return {
    propertyAddress: "",
    purchasePrice: "",
    mortgagePayoff: "",
    commissionPct: "6",
    effectiveDate: todayLocal(),
    inspectionDays: String(preset.inspectionDays),
    loanApprovalDays: String(preset.loanApprovalDays),
    closingDays: String(preset.closingDays),
    hasHoa: false,
  };
}

function sampleDraft(): Draft {
  return {
    propertyAddress: DEFAULT_FORM.propertyAddress,
    purchasePrice: String(DEFAULT_FORM.purchasePrice),
    mortgagePayoff: String(DEFAULT_FORM.mortgagePayoff),
    commissionPct: String(Number((DEFAULT_FORM.commissionRate * 100).toFixed(2))),
    effectiveDate: todayLocal(),
    inspectionDays: String(DEFAULT_FORM.inspectionDays),
    loanApprovalDays: String(DEFAULT_FORM.loanApprovalDays),
    closingDays: String(DEFAULT_FORM.closingDays),
    hasHoa: DEFAULT_FORM.hasHoa,
  };
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-[13px] leading-snug text-alert">
      {message}
    </p>
  );
}

function Label({
  htmlFor,
  children,
  hint,
}: {
  htmlFor: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label htmlFor={htmlFor} className="block text-[14px] font-medium text-ink">
      {children}
      {hint && <span className="ml-1.5 font-normal text-ink-soft">{hint}</span>}
    </label>
  );
}

function Affix({
  side,
  children,
}: {
  side: "left" | "right";
  children: React.ReactNode;
}) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 flex items-center text-[14px] text-ink-soft ${
        side === "left" ? "left-3.5" : "right-3.5"
      }`}
    >
      {children}
    </span>
  );
}

function matchPreset(draft: Draft): DealPresetKey | null {
  for (const key of Object.keys(DEAL_PRESETS) as DealPresetKey[]) {
    const p = DEAL_PRESETS[key].patch;
    if (
      Number(draft.inspectionDays) === p.inspectionDays &&
      Number(draft.loanApprovalDays) === p.loanApprovalDays &&
      Number(draft.closingDays) === p.closingDays
    ) {
      return key;
    }
  }
  return null;
}

/** The questions. Mounted fresh every time the dialog opens, so it always starts clean. */
function DealQuestions({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: NewDealModalProps["onSubmit"];
}) {
  const [draft, setDraft] = useState<Draft>(blankDraft);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [tried, setTried] = useState(false);

  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  const activePreset = matchPreset(draft);

  const toDeal = (d: Draft) => ({
    propertyAddress: d.propertyAddress.trim(),
    purchasePrice: Number(d.purchasePrice) || 0,
    mortgagePayoff: Number(d.mortgagePayoff) || 0,
    commissionRate: (Number(d.commissionPct) || 0) / 100,
    effectiveDate: d.effectiveDate,
    inspectionDays: Number(d.inspectionDays) || 0,
    loanApprovalDays: Number(d.loanApprovalDays) || 0,
    closingDays: Number(d.closingDays) || 0,
    hasHoa: d.hasHoa,
  });

  const validate = (d: Draft): FieldErrors => {
    const result = DealInputSchema.safeParse(toDeal(d));
    if (result.success) return {};
    const out: FieldErrors = {};
    for (const issue of result.error.issues) {
      const key = issue.path[0] as keyof DealInput | undefined;
      if (key && !out[key]) out[key] = issue.message;
    }
    return out;
  };

  const update = (patch: Partial<Draft>) => {
    const next = { ...draft, ...patch };
    set(patch);
    if (tried) setErrors(validate(next));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    const found = validate(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const parsed = DealInputSchema.parse(toDeal(draft));
    onSubmit(parsed, matchPreset(draft));
  };

  const periodsInvalid =
    errors.inspectionDays || errors.loanApprovalDays || errors.closingDays;

  return (
    <form onSubmit={handleSubmit} noValidate aria-labelledby="deal-modal-title">
      {/* Header band */}
      <div className="relative overflow-hidden rounded-t-[16.5px] border-b border-rule bg-[linear-gradient(135deg,var(--color-shallows)_0%,#ffffff_65%)] px-6 pb-5 pt-6">
        <div
          aria-hidden="true"
          className="absolute -right-10 -top-12 h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(217,142,4,0.22),transparent_70%)]"
        />
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-gulf">
          New deal
        </p>
        <h2
          id="deal-modal-title"
          className="mt-1 font-serif text-[28px] leading-tight text-ink"
        >
          Tell me about the deal
        </h2>
        <p className="mt-1.5 max-w-[42ch] text-[14px] leading-snug text-ink-soft">
          Answer a few questions and the calendar, net sheet and checklist
          rebuild around it.
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-white/80 hover:text-ink"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="space-y-6 px-6 py-6">
        {/* 1. Property */}
        <section>
          <Label htmlFor="deal-modal-address">1. What&apos;s the property address?</Label>
          <textarea
            id="deal-modal-address"
            rows={2}
            placeholder="412 Miracle Strip Pkwy SE, Fort Walton Beach, FL 32548"
            value={draft.propertyAddress}
            aria-invalid={Boolean(errors.propertyAddress)}
            aria-describedby={errors.propertyAddress ? "deal-modal-address-error" : undefined}
            onChange={(e) => update({ propertyAddress: e.target.value })}
            className={inputClass(Boolean(errors.propertyAddress), "mt-1.5 h-auto resize-none px-3.5 py-2.5 leading-snug")}
          />
          <FieldError id="deal-modal-address-error" message={errors.propertyAddress} />
        </section>

        {/* 2. Money */}
        <section className="grid grid-cols-2 gap-x-3 gap-y-4">
          <div className="col-span-2">
            <Label htmlFor="deal-modal-price">2. What&apos;s the purchase price?</Label>
            <div className="relative mt-1.5">
              <Affix side="left">$</Affix>
              <input
                id="deal-modal-price"
                type="text"
                inputMode="numeric"
                placeholder="465,000"
                value={formatThousands(draft.purchasePrice)}
                aria-invalid={Boolean(errors.purchasePrice)}
                aria-describedby={errors.purchasePrice ? "deal-modal-price-error" : undefined}
                onChange={(e) => update({ purchasePrice: digitsOnly(e.target.value) })}
                className={inputClass(Boolean(errors.purchasePrice), "pl-8 pr-3.5")}
              />
            </div>
            <FieldError id="deal-modal-price-error" message={errors.purchasePrice} />
          </div>

          <div>
            <Label htmlFor="deal-modal-payoff">Mortgage payoff</Label>
            <div className="relative mt-1.5">
              <Affix side="left">$</Affix>
              <input
                id="deal-modal-payoff"
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={formatThousands(draft.mortgagePayoff)}
                aria-invalid={Boolean(errors.mortgagePayoff)}
                onChange={(e) => update({ mortgagePayoff: digitsOnly(e.target.value) })}
                className={inputClass(Boolean(errors.mortgagePayoff), "pl-8 pr-3.5")}
              />
            </div>
            <FieldError id="deal-modal-payoff-error" message={errors.mortgagePayoff} />
          </div>

          <div>
            <Label htmlFor="deal-modal-commission">Total commission</Label>
            <div className="relative mt-1.5">
              <input
                id="deal-modal-commission"
                type="text"
                inputMode="decimal"
                placeholder="6"
                value={draft.commissionPct}
                aria-invalid={Boolean(errors.commissionRate)}
                onChange={(e) =>
                  update({ commissionPct: e.target.value.replace(/[^\d.]/g, "") })
                }
                className={inputClass(Boolean(errors.commissionRate), "pl-3.5 pr-8")}
              />
              <Affix side="right">%</Affix>
            </div>
            <FieldError
              id="deal-modal-commission-error"
              message={errors.commissionRate ? "Use a rate between 0% and 15%" : undefined}
            />
          </div>
        </section>

        {/* 3. Timeline */}
        <section>
          <Label htmlFor="deal-modal-effective">3. When is the effective date?</Label>
          <input
            id="deal-modal-effective"
            type="date"
            value={draft.effectiveDate}
            aria-invalid={Boolean(errors.effectiveDate)}
            onChange={(e) => update({ effectiveDate: e.target.value })}
            className={inputClass(Boolean(errors.effectiveDate), "mt-1.5 px-3.5")}
          />
          <FieldError id="deal-modal-effective-error" message={errors.effectiveDate} />

          <div className="mt-5">
            <span id="deal-modal-preset-label" className="block text-[14px] font-medium">
              4. What kind of deal is it?
            </span>
            <div
              role="radiogroup"
              aria-labelledby="deal-modal-preset-label"
              className="mt-1.5 grid grid-cols-3 gap-2"
            >
              {(Object.keys(DEAL_PRESETS) as DealPresetKey[]).map((key) => {
                const preset = DEAL_PRESETS[key];
                const selected = activePreset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    title={preset.detail}
                    onClick={() =>
                      update({
                        inspectionDays: String(preset.patch.inspectionDays),
                        loanApprovalDays: String(preset.patch.loanApprovalDays),
                        closingDays: String(preset.patch.closingDays),
                      })
                    }
                    className={`rounded-lg border px-2 py-2.5 text-[13px] font-medium leading-tight transition-all ${
                      selected
                        ? "border-transparent bg-[linear-gradient(135deg,var(--color-gulf),var(--color-gulf-deep))] text-white shadow-sm"
                        : "border-rule-strong bg-paper text-ink hover:border-gulf hover:bg-shallows/50"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[13px] text-ink-soft">
              {activePreset
                ? DEAL_PRESETS[activePreset].detail
                : "Custom timeline. Adjust the days below."}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            {(
              [
                { id: "inspectionDays", label: "Inspection" },
                { id: "loanApprovalDays", label: "Loan" },
                { id: "closingDays", label: "Closing" },
              ] as const
            ).map((field) => (
              <div key={field.id}>
                <Label htmlFor={`deal-modal-${field.id}`}>{field.label}</Label>
                <input
                  id={`deal-modal-${field.id}`}
                  type="text"
                  inputMode="numeric"
                  value={draft[field.id]}
                  aria-invalid={Boolean(errors[field.id])}
                  aria-describedby="deal-modal-period-help"
                  onChange={(e) => update({ [field.id]: digitsOnly(e.target.value) })}
                  className={inputClass(Boolean(errors[field.id]), "mt-1.5 px-3.5")}
                />
              </div>
            ))}
          </div>
          <p
            id="deal-modal-period-help"
            className={`mt-1.5 text-[13px] leading-snug ${periodsInvalid ? "text-alert" : "text-ink-soft"}`}
          >
            {periodsInvalid
              ? "Inspection can run up to 60 days, loan approval up to 90, and closing between 1 and 180."
              : "Calendar days after the effective date. Set the loan period to 0 for a cash deal."}
          </p>
        </section>

        {/* 5. HOA */}
        <section>
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-rule bg-shell/60 p-3.5 transition-colors hover:border-sandbar">
            <input
              type="checkbox"
              checked={draft.hasHoa}
              onChange={(e) => update({ hasHoa: e.target.checked })}
              className="mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer accent-gulf"
            />
            <span>
              <span className="block text-[14px] font-medium">
                5. Is it in an HOA or condo association?
              </span>
              <span className="mt-0.5 block text-[13px] leading-snug text-ink-soft">
                Adds the 3-day review period for the association disclosure.
              </span>
            </span>
          </label>
        </section>
      </div>

      {/* Footer */}
      <div className="flex flex-col-reverse items-stretch gap-3 rounded-b-[16.5px] border-t border-rule bg-shell/70 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => {
            setDraft(sampleDraft());
            setErrors({});
            setTried(false);
          }}
          className="text-left text-[13px] font-medium text-gulf underline decoration-gulf/30 underline-offset-4 transition-colors hover:text-gulf-deep hover:decoration-gulf"
        >
          Fill in a sample deal
        </button>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-11 flex-1 rounded-lg border border-rule-strong bg-paper px-5 text-[14px] font-medium text-ink transition-colors hover:border-gulf hover:text-gulf-deep sm:flex-none"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-11 flex-1 rounded-lg bg-[linear-gradient(135deg,var(--color-gulf),var(--color-gulf-deep))] px-6 text-[14px] font-semibold text-white shadow-[0_6px_18px_-6px_rgba(14,107,106,0.6)] transition-all hover:brightness-110 active:translate-y-px sm:flex-none"
          >
            Start this deal
          </button>
        </div>
      </div>
    </form>
  );
}

export function NewDealModal({ open, onClose, onSubmit }: NewDealModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // showModal() focuses the close button; put the cursor on the first question instead.
      dialog.querySelector<HTMLTextAreaElement>("textarea")?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="deal-modal-title"
      onClose={onClose}
      onClick={(e) => {
        // A click on the dimmed backdrop lands on the dialog element itself.
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-[min(580px,calc(100vw-1.5rem))] max-h-[calc(100dvh-1.5rem)] overflow-visible bg-transparent p-0 text-ink backdrop:bg-ink/55 backdrop:backdrop-blur-sm"
    >
      {open && (
        <div className="modal-in relative">
          {/* Soft gradient glow behind the card */}
          <div
            aria-hidden="true"
            className={`absolute -inset-1.5 rounded-[24px] opacity-40 blur-xl ${GRADIENT}`}
          />
          {/* Gradient edge: 1.5px of gradient showing around the white card */}
          <div className={`relative rounded-[18px] p-[1.5px] ${GRADIENT}`}>
            <div className="max-h-[calc(100dvh-3rem)] overflow-y-auto rounded-[16.5px] bg-paper">
              <DealQuestions onClose={onClose} onSubmit={onSubmit} />
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
