import React from "react";
import { Milestone } from "../lib/schemas/deal";
import { isFixedHoliday } from "../lib/domain/farbar";
import { MILESTONE_SHORT_LABELS } from "../lib/deal-defaults";
import {
  addUtcDays,
  daysBetween,
  formatLongDate,
  formatMonthShort,
  formatShortDate,
  parseIsoDate,
  toIsoDate,
} from "../lib/format";

const HOLIDAY_NAMES: Record<string, string> = {
  "01-01": "New Year's Day",
  "06-19": "Juneteenth",
  "07-04": "Independence Day",
  "11-11": "Veterans Day",
  "12-25": "Christmas Day",
};

const WEEKDAYS = [
  { short: "S", long: "Sunday" },
  { short: "M", long: "Monday" },
  { short: "T", long: "Tuesday" },
  { short: "W", long: "Wednesday" },
  { short: "T", long: "Thursday" },
  { short: "F", long: "Friday" },
  { short: "S", long: "Saturday" },
];

export interface NumberedMilestone extends Milestone {
  number: number;
}

function rolloverReason(rawIso: string): string {
  const date = parseIsoDate(rawIso);
  const holiday = HOLIDAY_NAMES[rawIso.slice(5)];
  if (holiday) return holiday;
  const day = date.getUTCDay();
  return day === 6 ? "a Saturday" : day === 0 ? "a Sunday" : "a non-business day";
}

function MilestoneNumber({
  n,
  tone,
}: {
  n: number;
  tone: "solid" | "inverse" | "moved";
}) {
  const styles = {
    solid: "bg-gulf text-white",
    inverse: "bg-white text-gulf-deep",
    moved: "border border-dashed border-buoy text-buoy-ink bg-paper",
  }[tone];
  return (
    <span
      className={`inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full px-1 text-[11px] font-semibold tabular-nums leading-none ${styles}`}
    >
      {n}
    </span>
  );
}

interface ContractCalendarProps {
  effectiveDate: string;
  milestones: NumberedMilestone[];
}

export function ContractCalendar({
  effectiveDate,
  milestones,
}: ContractCalendarProps) {
  if (milestones.length === 0) {
    return (
      <section
        aria-labelledby="calendar-heading"
        className="rounded-[10px] border border-rule bg-paper px-5 py-10 text-center"
      >
        <h2 id="calendar-heading" className="text-[17px] font-semibold">
          Contract calendar
        </h2>
        <p className="mx-auto mt-1 max-w-sm text-[14px] text-ink-soft">
          Fix the highlighted fields in the contract terms and the deadlines will
          appear here.
        </p>
      </section>
    );
  }

  const start = parseIsoDate(effectiveDate);
  const lastIso = milestones.reduce(
    (max, m) => (m.adjustedDate > max ? m.adjustedDate : max),
    effectiveDate,
  );
  const end = parseIsoDate(lastIso);
  const gridStart = addUtcDays(start, -start.getUTCDay());
  const gridEnd = addUtcDays(end, 6 - end.getUTCDay());
  const totalDays = daysBetween(toIsoDate(gridStart), toIsoDate(gridEnd)) + 1;

  const byAdjusted = new Map<string, NumberedMilestone[]>();
  const byRaw = new Map<string, NumberedMilestone[]>();
  for (const m of milestones) {
    byAdjusted.set(m.adjustedDate, [...(byAdjusted.get(m.adjustedDate) ?? []), m]);
    if (m.rolledOver) {
      byRaw.set(m.rawDate, [...(byRaw.get(m.rawDate) ?? []), m]);
    }
  }

  const days = Array.from({ length: totalDays }, (_, i) => {
    const date = addUtcDays(gridStart, i);
    const iso = toIsoDate(date);
    const weekday = date.getUTCDay();
    return {
      iso,
      date,
      dayOfMonth: date.getUTCDate(),
      isWeekend: weekday === 0 || weekday === 6,
      holiday: isFixedHoliday(date) ? HOLIDAY_NAMES[iso.slice(5)] : undefined,
      inContract: iso >= effectiveDate && iso <= lastIso,
      isEffective: iso === effectiveDate,
      due: byAdjusted.get(iso) ?? [],
      moved: byRaw.get(iso) ?? [],
      showMonth: i === 0 || date.getUTCDate() === 1,
    };
  });

  const movedCount = milestones.filter((m) => m.rolledOver).length;
  const contractLength = daysBetween(effectiveDate, lastIso);

  return (
    <section
      aria-labelledby="calendar-heading"
      className="rounded-[10px] border border-rule bg-paper"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 pt-4">
        <h2 id="calendar-heading" className="text-[17px] font-semibold">
          Contract calendar
        </h2>
        <p className="text-[14px] text-ink-soft">
          {contractLength} days, effective to closing
          {movedCount > 0 &&
            `, ${movedCount} ${movedCount === 1 ? "deadline" : "deadlines"} moved`}
        </p>
      </div>

      {/* Calendar grid */}
      <div className="px-3 pt-4 sm:px-5">
        {/* The visual grid is hidden from screen readers; the list below carries the same dates. */}
        <div aria-hidden="true" className="overflow-hidden rounded-md border border-rule">
          <div className="grid grid-cols-7 border-b border-rule bg-shell">
            {WEEKDAYS.map((d) => (
              <div
                key={d.long}
                title={d.long}
                className="py-1.5 text-center text-[12px] font-medium text-ink-soft"
              >
                {d.short}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-px bg-rule">
            {days.map((day) => {
              const isDue = day.due.length > 0;
              const isMoved = day.moved.length > 0;
              const nonBusiness = day.isWeekend || Boolean(day.holiday);

              let cellTone = "bg-shell text-ink-faint";
              if (day.inContract) cellTone = "bg-paper text-ink";
              if (day.inContract && nonBusiness) cellTone = "bg-paper text-ink-soft hatch";
              if (isMoved) cellTone = "bg-buoy-soft text-buoy-ink";
              if (isDue) cellTone = "bg-gulf text-white";

              const descriptions = [
                formatLongDate(day.iso),
                day.isEffective ? "contract effective" : "",
                day.holiday ?? "",
                ...day.due.map((m) => `${m.label} due`),
                ...day.moved.map((m) => `${m.label} moved from here`),
              ].filter(Boolean);

              return (
                <div
                  key={day.iso}
                  title={descriptions.join(", ")}
                  className={`relative flex min-h-[52px] flex-col p-1 transition-colors duration-200 sm:min-h-[78px] sm:p-1.5 ${cellTone}`}
                >
                  {day.isEffective && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 border-2 border-gulf"
                    />
                  )}
                  {isMoved && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[3px] rounded-[3px] border border-dashed border-buoy"
                    />
                  )}

                  <span className="text-[12px] tabular-nums leading-none sm:text-[13px]">
                    {day.showMonth && (
                      <span className="mr-0.5 font-semibold">
                        {formatMonthShort(day.date)}
                      </span>
                    )}
                    {day.dayOfMonth}
                  </span>

                  <div className="mt-auto flex flex-col gap-0.5">
                    {day.isEffective && (
                      <span className="hidden text-[11px] font-semibold leading-tight text-gulf-deep sm:block">
                        Effective
                      </span>
                    )}
                    {day.holiday && day.inContract && !isDue && !isMoved && (
                      <span className="hidden text-[11px] leading-tight sm:block">
                        {day.holiday}
                      </span>
                    )}
                    {day.due.map((m) => (
                      <span key={m.id} className="flex items-start gap-1">
                        <MilestoneNumber n={m.number} tone="inverse" />
                        <span className="hidden pt-[2px] text-[11px] font-medium leading-tight sm:inline">
                          {MILESTONE_SHORT_LABELS[m.id] ?? m.label}
                        </span>
                      </span>
                    ))}
                    {day.moved.map((m) => (
                      <span key={m.id} className="flex items-center gap-1">
                        <MilestoneNumber n={m.number} tone="moved" />
                        <span className="hidden text-[11px] leading-tight sm:inline">
                          Moved
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-ink-soft">
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="h-3.5 w-3.5 border-2 border-gulf bg-paper" />
            Effective date
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="h-3.5 w-3.5 rounded-[2px] bg-gulf" />
            Deadline
          </li>
          <li className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 rounded-[2px] border border-dashed border-buoy bg-buoy-soft"
            />
            Original date, moved to the next business day
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="hatch h-3.5 w-3.5 border border-rule-strong bg-paper" />
            Weekend or holiday
          </li>
        </ul>
      </div>

      {/* Deadline list */}
      <ol className="mt-5 border-t border-rule">
        {milestones.map((m) => (
          <li
            key={m.id}
            className="grid grid-cols-[auto_1fr] items-start gap-x-3 border-b border-rule px-5 py-3.5 last:border-b-0 sm:grid-cols-[auto_1fr_auto]"
          >
            <span className="mt-0.5">
              <MilestoneNumber n={m.number} tone="solid" />
            </span>
            <div>
              <p className="text-[15px] font-medium">{m.label}</p>
              {m.rolledOver ? (
                <p className="mt-0.5 text-[13px] leading-snug text-buoy-ink">
                  Day {daysBetween(effectiveDate, m.rawDate)} lands on{" "}
                  {rolloverReason(m.rawDate)} ({formatShortDate(m.rawDate)}), so it
                  moves to the next business day.
                </p>
              ) : (
                <p className="mt-0.5 text-[13px] text-ink-soft">
                  Day {daysBetween(effectiveDate, m.adjustedDate)} after the
                  effective date
                </p>
              )}
            </div>
            <p className="col-start-2 mt-1 text-[15px] font-semibold tabular-nums sm:col-start-3 sm:mt-0 sm:text-right">
              {formatLongDate(m.adjustedDate)}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
