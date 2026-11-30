import { useState, type ReactElement, type ReactNode } from 'react';
import {
  CalendarIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  GoalIcon,
  RepeatIcon,
} from './icons';
import './SchedulePickers.css';

export type SchedulePageId =
  | 'instant'
  | 'overview'
  | 'start'
  | 'startCalendar'
  | 'repeat'
  | 'custom'
  | 'ends'
  | 'endCalendar'
  | 'count';

export type RepeatUnit = 'day' | 'week' | 'month' | 'year';

export const DAY_MS = 86_400_000;
const REPEAT_UNITS: readonly RepeatUnit[] = ['day', 'week', 'month', 'year'];
const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

const DATE_SHORT_FMT = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

const MONTH_YEAR_FMT = new Intl.DateTimeFormat('en-GB', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const DATE_FULL_FMT = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'full',
  timeZone: 'UTC',
});

export function formatShortDate(utc: number): string {
  return DATE_SHORT_FMT.format(utc).replace(',', '');
}

export function getMonthStartUtc(utc: number, offsetMonths = 0): number {
  const d = new Date(utc);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + offsetMonths, 1);
}

export function SheetStack({
  title,
  deep = false,
  onBack,
  children,
}: {
  title: string;
  deep?: boolean;
  onBack: () => void;
  children: ReactNode;
}): ReactElement {
  return (
    <section aria-label={title} className="nc-sp-sheet-stack" data-deep={deep}>
      <div className="nc-sp-sheet">
        <header className="nc-sp-sheet-title">
          <button
            type="button"
            className="nc-sp-back-btn"
            aria-label={`Back from ${title}`}
            data-focus="back"
            onClick={onBack}
          >
            <ChevronLeftIcon size={14} />
          </button>
          <h2>{title}</h2>
        </header>
        {children}
      </div>
    </section>
  );
}

export function DetailRow({
  label,
  value,
  icon,
  focusKey,
  onClick,
}: {
  label: string;
  value: string;
  icon: 'calendar' | 'repeat' | 'goal';
  focusKey: string;
  onClick: () => void;
}): ReactElement {
  return (
    <button
      type="button"
      className="nc-sp-detail-row"
      data-focus={focusKey}
      onClick={onClick}
    >
      {icon === 'calendar' && <CalendarIcon size={16} />}
      {icon === 'repeat' && <RepeatIcon size={16} />}
      {icon === 'goal' && <GoalIcon size={16} />}
      <span>{label}</span>
      <strong>{value}</strong>
      <ChevronRightIcon size={13} />
    </button>
  );
}

export function ChoiceRow({
  label,
  value,
  selected,
  next,
  onClick,
}: {
  label: string;
  value?: string;
  selected?: boolean;
  next?: SchedulePageId;
  onClick: () => void;
}): ReactElement {
  return (
    <button
      type="button"
      className="nc-sp-choice"
      data-next={next}
      data-focus={next}
      aria-pressed={next ? undefined : selected}
      onClick={onClick}
    >
      <span>{label}</span>
      {value && <span className="nc-sp-choice-val">{value}</span>}
      <span className="nc-sp-choice-mark">
        {next ? <ChevronRightIcon size={14} /> : selected ? <CheckIcon size={14} /> : null}
      </span>
    </button>
  );
}

export function MonthCalendar({
  selected,
  min,
  onSelect,
}: {
  selected: number;
  min: number;
  onSelect: (utc: number) => void;
}): ReactElement {
  const [monthUtc, setMonthUtc] = useState(() => getMonthStartUtc(selected));
  const firstWeekdayOffset = (new Date(monthUtc).getUTCDay() + 6) % 7;
  const daysInMonth = (getMonthStartUtc(monthUtc, 1) - monthUtc) / DAY_MS;

  return (
    <div className="nc-sp-calendar">
      <div className="nc-sp-month-bar">
        <strong aria-live="polite">{MONTH_YEAR_FMT.format(monthUtc)}</strong>
        <button
          type="button"
          className="nc-sp-month-nav"
          aria-label="Previous month"
          disabled={monthUtc <= getMonthStartUtc(min)}
          onClick={() => setMonthUtc(getMonthStartUtc(monthUtc, -1))}
        >
          <ChevronLeftIcon size={14} />
        </button>
        <button
          type="button"
          className="nc-sp-month-nav"
          aria-label="Next month"
          onClick={() => setMonthUtc(getMonthStartUtc(monthUtc, 1))}
        >
          <ChevronRightIcon size={14} />
        </button>
      </div>
      <div className="nc-sp-day-grid" key={monthUtc}>
        {WEEKDAYS.map((day, idx) => (
          <span key={idx} className="nc-sp-weekday" aria-hidden="true">
            {day}
          </span>
        ))}
        {Array.from({ length: firstWeekdayOffset }, (_, idx) => (
          <span key={`pad-${idx}`} aria-hidden="true" />
        ))}
        {Array.from({ length: daysInMonth }, (_, idx) => {
          const dayUtc = monthUtc + idx * DAY_MS;
          return (
            <button
              key={dayUtc}
              type="button"
              disabled={dayUtc < min}
              aria-pressed={dayUtc === selected}
              aria-label={DATE_FULL_FMT.format(dayUtc)}
              onClick={() => onSelect(dayUtc)}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function IntervalForm({
  initialCount,
  initialUnit,
  onSave,
}: {
  initialCount: number;
  initialUnit?: RepeatUnit;
  onSave: (count: number, unit: RepeatUnit) => void;
}): ReactElement {
  const [countStr, setCountStr] = useState(String(initialCount));
  const [unit, setUnit] = useState<RepeatUnit>(initialUnit ?? 'month');

  return (
    <form
      className="nc-sp-interval-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(Math.max(1, Number(countStr) || 1), unit);
      }}
    >
      <label>
        <span>{initialUnit ? 'Repeat every' : 'Payments'}</span>
        <input
          type="number"
          required
          min={1}
          max={999}
          step={1}
          value={countStr}
          onChange={(e) => setCountStr(e.target.value)}
        />
      </label>
      {initialUnit && (
        <label>
          <span>Unit</span>
          <select value={unit} onChange={(e) => setUnit(e.target.value as RepeatUnit)}>
            {REPEAT_UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
                {Number(countStr) === 1 ? '' : 's'}
              </option>
            ))}
          </select>
        </label>
      )}
      <button type="submit" className="nc-sp-done-btn">
        Done
      </button>
    </form>
  );
}
