"use client";

import React from "react";
import { DealInput } from "../lib/schemas/deal";
import { DEAL_PRESETS, DealPresetKey } from "../lib/deal-defaults";

type FieldErrors = Partial<Record<keyof DealInput, string>>;

interface TermsFormProps {
  form: DealInput;
  errors: FieldErrors;
  activePreset: DealPresetKey | null;
  onChange: (patch: Partial<DealInput>, clearsPreset?: boolean) => void;
  onPreset: (key: DealPresetKey) => void;
}

const inputBase =
  "h-10 w-full rounded-md border bg-paper text-[15px] text-ink tabular-nums placeholder:text-ink-faint transition-colors focus:outline-none focus-visible:outline-none focus:border-gulf focus:ring-2 focus:ring-gulf/15";

function inputClass(hasError: boolean, extra = "") {
  return `${inputBase} ${hasError ? "border-alert" : "border-rule-strong"} ${extra}`;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-[13px] leading-snug text-alert">
      {message}
    </p>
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
        side === "left" ? "left-3" : "right-3"
      }`}
    >
      {children}
    </span>
  );
}

export function TermsForm({
  form,
  errors,
  activePreset,
  onChange,
  onPreset,
}: TermsFormProps) {
  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="rounded-[10px] border border-rule bg-paper"
      aria-labelledby="terms-heading"
    >
      <div className="border-b border-rule px-5 py-4">
        <h2 id="terms-heading" className="text-[17px] font-semibold">
          Contract terms
        </h2>
        <p className="mt-0.5 text-[14px] text-ink-soft">
          Everything on the right updates as you type.
        </p>
      </div>

      {/* Property */}
      <fieldset className="px-5 pt-5">
        <legend className="sr-only">Property</legend>
        <label htmlFor="propertyAddress" className="block text-[14px] font-medium">
          Property address
        </label>
        <textarea
          id="propertyAddress"
          rows={2}
          value={form.propertyAddress}
          aria-invalid={Boolean(errors.propertyAddress)}
          aria-describedby={errors.propertyAddress ? "propertyAddress-error" : undefined}
          onChange={(e) => onChange({ propertyAddress: e.target.value })}
          className={`${inputClass(Boolean(errors.propertyAddress), "mt-1.5 h-auto resize-none px-3 py-2 leading-snug")}`}
        />
        <FieldError id="propertyAddress-error" message={errors.propertyAddress} />
      </fieldset>

      {/* Money */}
      <fieldset className="grid grid-cols-2 gap-x-3 gap-y-4 px-5 pt-5">
        <legend className="sr-only">Price and payoff</legend>

        <div className="col-span-2">
          <label htmlFor="purchasePrice" className="block text-[14px] font-medium">
            Purchase price
          </label>
          <div className="relative mt-1.5">
            <Affix side="left">$</Affix>
            <input
              id="purchasePrice"
              type="number"
              inputMode="numeric"
              min={0}
              step={1000}
              value={form.purchasePrice}
              aria-invalid={Boolean(errors.purchasePrice)}
              aria-describedby={errors.purchasePrice ? "purchasePrice-error" : undefined}
              onChange={(e) =>
                onChange({ purchasePrice: Number(e.target.value) || 0 })
              }
              className={inputClass(Boolean(errors.purchasePrice), "pl-7 pr-3")}
            />
          </div>
          <FieldError id="purchasePrice-error" message={errors.purchasePrice} />
        </div>

        <div>
          <label htmlFor="mortgagePayoff" className="block text-[14px] font-medium">
            Mortgage payoff
          </label>
          <div className="relative mt-1.5">
            <Affix side="left">$</Affix>
            <input
              id="mortgagePayoff"
              type="number"
              inputMode="numeric"
              min={0}
              step={1000}
              value={form.mortgagePayoff}
              aria-invalid={Boolean(errors.mortgagePayoff)}
              onChange={(e) =>
                onChange({ mortgagePayoff: Number(e.target.value) || 0 })
              }
              className={inputClass(Boolean(errors.mortgagePayoff), "pl-7 pr-3")}
            />
          </div>
          <FieldError id="mortgagePayoff-error" message={errors.mortgagePayoff} />
        </div>

        <div>
          <label htmlFor="commissionRate" className="block text-[14px] font-medium">
            Total commission
          </label>
          <div className="relative mt-1.5">
            <input
              id="commissionRate"
              type="number"
              inputMode="decimal"
              min={0}
              max={15}
              step={0.25}
              value={Number((form.commissionRate * 100).toFixed(2))}
              aria-invalid={Boolean(errors.commissionRate)}
              onChange={(e) =>
                onChange({ commissionRate: (Number(e.target.value) || 0) / 100 })
              }
              className={inputClass(Boolean(errors.commissionRate), "pl-3 pr-8")}
            />
            <Affix side="right">%</Affix>
          </div>
          <FieldError
            id="commissionRate-error"
            message={errors.commissionRate ? "Use a rate between 0% and 15%" : undefined}
          />
        </div>
      </fieldset>

      {/* Timeline */}
      <fieldset className="mt-5 border-t border-rule px-5 pt-5">
        <legend className="sr-only">Contract timeline</legend>

        <label htmlFor="effectiveDate" className="block text-[14px] font-medium">
          Effective date
        </label>
        <input
          id="effectiveDate"
          type="date"
          value={form.effectiveDate}
          aria-invalid={Boolean(errors.effectiveDate)}
          onChange={(e) => onChange({ effectiveDate: e.target.value })}
          className={inputClass(Boolean(errors.effectiveDate), "mt-1.5 px-3")}
        />
        <FieldError id="effectiveDate-error" message={errors.effectiveDate} />

        <div className="mt-4">
          <span id="preset-label" className="block text-[14px] font-medium">
            Start from a common timeline
          </span>
          <div
            role="radiogroup"
            aria-labelledby="preset-label"
            className="mt-1.5 grid grid-cols-3 overflow-hidden rounded-md border border-rule-strong"
          >
            {(Object.keys(DEAL_PRESETS) as DealPresetKey[]).map((key, i) => {
              const preset = DEAL_PRESETS[key];
              const selected = activePreset === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  title={preset.detail}
                  onClick={() => onPreset(key)}
                  className={`px-2 py-2 text-[13px] font-medium leading-tight transition-colors ${
                    i > 0 ? "border-l border-rule-strong" : ""
                  } ${
                    selected
                      ? "bg-gulf text-white"
                      : "bg-paper text-ink hover:bg-shallows/60"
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
              : "Or set each period yourself below."}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {(
            [
              { id: "inspectionDays", label: "Inspection", min: 0, max: 60, fallback: 0 },
              { id: "loanApprovalDays", label: "Loan", min: 0, max: 90, fallback: 0 },
              { id: "closingDays", label: "Closing", min: 1, max: 180, fallback: 1 },
            ] as const
          ).map((field) => (
            <div key={field.id}>
              <label
                htmlFor={field.id}
                className="block text-[14px] font-medium leading-tight"
              >
                {field.label}
              </label>
              <div className="mt-1.5">
                <input
                  id={field.id}
                  type="number"
                  inputMode="numeric"
                  min={field.min}
                  max={field.max}
                  value={form[field.id]}
                  aria-invalid={Boolean(errors[field.id])}
                  onChange={(e) =>
                    onChange(
                      { [field.id]: Number(e.target.value) || field.fallback },
                      true,
                    )
                  }
                  aria-describedby="period-help"
                  className={inputClass(Boolean(errors[field.id]), "px-3")}
                />
              </div>
            </div>
          ))}
        </div>
        {errors.inspectionDays || errors.loanApprovalDays || errors.closingDays ? (
          <p id="period-help" className="mt-1.5 text-[13px] leading-snug text-alert">
            Inspection can run up to 60 days, loan approval up to 90, and closing
            between 1 and 180.
          </p>
        ) : (
          <p id="period-help" className="mt-1.5 text-[13px] leading-snug text-ink-soft">
            Calendar days after the effective date. Set the loan period to 0 for a
            cash deal.
          </p>
        )}
      </fieldset>

      {/* Association */}
      <fieldset className="mt-5 border-t border-rule px-5 py-5">
        <legend className="sr-only">Association</legend>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={form.hasHoa}
            onChange={(e) => onChange({ hasHoa: e.target.checked })}
            className="mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer accent-gulf"
          />
          <span>
            <span className="block text-[14px] font-medium">
              Property is in an HOA or condo association
            </span>
            <span className="mt-0.5 block text-[13px] leading-snug text-ink-soft">
              Adds the 3-day review period for the association disclosure.
            </span>
          </span>
        </label>
      </fieldset>
    </form>
  );
}
