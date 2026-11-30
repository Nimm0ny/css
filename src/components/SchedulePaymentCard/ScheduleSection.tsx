import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { CalendarIcon } from './icons';
import {
  ChoiceRow,
  DAY_MS,
  DetailRow,
  formatShortDate,
  getMonthStartUtc,
  IntervalForm,
  MonthCalendar,
  SheetStack,
  type RepeatUnit,
  type SchedulePageId,
} from './SchedulePickers';
import './ScheduleSection.css';

export type PaymentEndRule =
  | { kind: 'never' }
  | { kind: 'date'; date: number }
  | { kind: 'count'; count: number };

const REPEAT_PRESETS = ['Never', 'Every week', 'Every 2 weeks', 'Every month'] as const;

function formatEndRule(rule: PaymentEndRule): string {
  if (rule.kind === 'date') return formatShortDate(rule.date);
  if (rule.kind === 'count') {
    return `After ${rule.count} payment${rule.count === 1 ? '' : 's'}`;
  }
  return 'Never';
}

function formatRepeatLabel(count: number, unit: RepeatUnit): string {
  return count === 1 ? `Every ${unit}` : `Every ${count} ${unit}s`;
}

function HeightFrame({ children }: { children: ReactNode }): ReactElement {
  const frameRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const inner = innerRef.current;
    if (!frame || !inner) return;

    const syncHeight = (): void => {
      frame.style.height = `${inner.getBoundingClientRect().height}px`;
    };
    syncHeight();

    const observer = new ResizeObserver(syncHeight);
    observer.observe(inner);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="nc-sp-height-frame" ref={frameRef}>
      <div className="nc-sp-screens" ref={innerRef}>
        {children}
      </div>
    </div>
  );
}

function Screen({
  name,
  page,
  children,
}: {
  name: SchedulePageId;
  page: SchedulePageId;
  children: ReactNode;
}): ReactElement {
  const visible = page === name;
  const [rendered, setRendered] = useState(visible);

  useEffect(() => {
    if (visible) {
      setRendered(true);
      return;
    }
    const timer = window.setTimeout(() => setRendered(false), 165);
    return () => window.clearTimeout(timer);
  }, [visible]);

  const shouldShow = visible || rendered;

  return (
    <div
      className="nc-sp-screen"
      data-page={name}
      data-visible={visible}
      inert={!visible}
      aria-hidden={!visible}
    >
      {shouldShow && children}
    </div>
  );
}

export interface ScheduleSectionProps {
  page: SchedulePageId;
  isScheduled: boolean;
  confirmed: boolean;
  firstName: string;
  currencySymbol: string;
  amountFormatted: string;
  initialDateUtc: number;
  startDateUtc: number;
  repeats: string;
  ends: PaymentEndRule;
  onNavigate: (nextPage: SchedulePageId, focusTarget: string) => void;
  onBack: () => void;
  onSelectStartDate: (utc: number) => void;
  onSelectRepeat: (label: string) => void;
  onSelectEnds: (rule: PaymentEndRule) => void;
}

export function ScheduleSection({
  page,
  isScheduled,
  confirmed,
  firstName,
  currencySymbol,
  amountFormatted,
  initialDateUtc,
  startDateUtc,
  repeats,
  ends,
  onNavigate,
  onBack,
  onSelectStartDate,
  onSelectRepeat,
  onSelectEnds,
}: ScheduleSectionProps): ReactElement {
  const toggleId = useId();
  const [customRepeat, setCustomRepeat] = useState<{ count: number; unit: RepeatUnit }>({
    count: 1,
    unit: 'month',
  });

  const hasRepeat = repeats !== 'Never';
  const endsLabel = formatEndRule(ends);

  const quickStartDates: readonly [string, number][] = [
    ['Tomorrow', initialDateUtc],
    ['Next Monday', initialDateUtc + 4 * DAY_MS],
    ['In two weeks', initialDateUtc + 13 * DAY_MS],
    ['1st of the month', getMonthStartUtc(initialDateUtc, 1)],
  ];

  return (
    <section
      className="nc-sp-schedule"
      aria-label="Payment schedule"
      data-open={isScheduled}
    >
      <div className="nc-sp-schedule-head">
        <span className="nc-sp-cal-tile">
          <CalendarIcon size={16} />
        </span>
        <div className="nc-sp-schedule-label">
          <label htmlFor={toggleId}>Schedule for later</label>
          <p key={String(isScheduled)}>
            {isScheduled
              ? 'Choose when it goes, and if it repeats'
              : 'Off · sends right away'}
          </p>
        </div>
        <button
          id={toggleId}
          type="button"
          role="switch"
          aria-checked={isScheduled}
          aria-label="Schedule for later"
          disabled={confirmed}
          className="nc-sp-switch"
          onClick={() => onNavigate(isScheduled ? 'instant' : 'overview', 'toggle')}
        >
          <span className="nc-sp-switch-thumb" aria-hidden="true" />
        </button>
      </div>

      <div inert={confirmed}>
        <HeightFrame>
          <Screen name="instant" page={page}>
            <p className="nc-sp-summary nc-sp-instant-summary">
              {firstName} gets{' '}
              <strong>
                {currencySymbol}
                {amountFormatted}
              </strong>{' '}
              in a few seconds.
            </p>
          </Screen>

          <Screen name="overview" page={page}>
            <div className="nc-sp-details">
              <DetailRow
                label="Start date"
                value={formatShortDate(startDateUtc)}
                icon="calendar"
                focusKey="start"
                onClick={() => onNavigate('start', 'back')}
              />
              <DetailRow
                label="Repeats"
                value={repeats}
                icon="repeat"
                focusKey="repeat"
                onClick={() => onNavigate('repeat', 'back')}
              />
              {hasRepeat && (
                <DetailRow
                  label="Ends"
                  value={endsLabel}
                  icon="goal"
                  focusKey="ends"
                  onClick={() => onNavigate('ends', 'back')}
                />
              )}
              <p className="nc-sp-summary">
                {firstName} gets{' '}
                <strong>
                  {currencySymbol}
                  {amountFormatted}
                </strong>{' '}
                on <strong>{formatShortDate(startDateUtc)}</strong>
                {hasRepeat && `, then ${repeats.toLowerCase()}`}
                {hasRepeat && ends.kind === 'date' && ` until ${formatShortDate(ends.date)}`}
                {hasRepeat &&
                  ends.kind === 'count' &&
                  ` (${ends.count} payment${ends.count === 1 ? '' : 's'} total)`}
                .
              </p>
            </div>
          </Screen>

          <Screen name="start" page={page}>
            <SheetStack title="Start date" onBack={onBack}>
              {quickStartDates.map(([label, utc]) => (
                <ChoiceRow
                  key={label}
                  label={label}
                  value={formatShortDate(utc)}
                  selected={utc === startDateUtc}
                  onClick={() => onSelectStartDate(utc)}
                />
              ))}
              <ChoiceRow
                label="Pick a date"
                next="startCalendar"
                onClick={() => onNavigate('startCalendar', 'back')}
              />
            </SheetStack>
          </Screen>

          <Screen name="startCalendar" page={page}>
            <SheetStack title="Pick a date" deep onBack={onBack}>
              <MonthCalendar
                selected={startDateUtc}
                min={initialDateUtc}
                onSelect={onSelectStartDate}
              />
            </SheetStack>
          </Screen>

          <Screen name="repeat" page={page}>
            <SheetStack title="Repeats" onBack={onBack}>
              {REPEAT_PRESETS.map((preset) => (
                <ChoiceRow
                  key={preset}
                  label={preset}
                  selected={repeats === preset}
                  onClick={() => onSelectRepeat(preset)}
                />
              ))}
              <ChoiceRow
                label="Custom"
                next="custom"
                onClick={() => onNavigate('custom', 'back')}
              />
            </SheetStack>
          </Screen>

          <Screen name="custom" page={page}>
            <SheetStack title="Custom repeat" deep onBack={onBack}>
              <IntervalForm
                initialCount={customRepeat.count}
                initialUnit={customRepeat.unit}
                onSave={(count, unit) => {
                  setCustomRepeat({ count, unit });
                  onSelectRepeat(formatRepeatLabel(count, unit));
                }}
              />
            </SheetStack>
          </Screen>

          <Screen name="ends" page={page}>
            <SheetStack title="Ends" onBack={onBack}>
              <ChoiceRow
                label="Never"
                selected={ends.kind === 'never'}
                onClick={() => onSelectEnds({ kind: 'never' })}
              />
              <ChoiceRow
                label="On a date"
                next="endCalendar"
                value={ends.kind === 'date' ? endsLabel : undefined}
                onClick={() => onNavigate('endCalendar', 'back')}
              />
              <ChoiceRow
                label="After a number of payments"
                next="count"
                onClick={() => onNavigate('count', 'back')}
              />
            </SheetStack>
          </Screen>

          <Screen name="endCalendar" page={page}>
            <SheetStack title="End date" deep onBack={onBack}>
              <MonthCalendar
                selected={ends.kind === 'date' ? ends.date : startDateUtc}
                min={startDateUtc}
                onSelect={(utc) => onSelectEnds({ kind: 'date', date: utc })}
              />
            </SheetStack>
          </Screen>

          <Screen name="count" page={page}>
            <SheetStack title="Number of payments" deep onBack={onBack}>
              <IntervalForm
                initialCount={ends.kind === 'count' ? ends.count : 2}
                onSave={(count) => onSelectEnds({ kind: 'count', count })}
              />
            </SheetStack>
          </Screen>
        </HeightFrame>
      </div>
    </section>
  );
}
