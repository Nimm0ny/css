import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import { CheckIcon, ChevronRightIcon } from './icons';
import type { SchedulePageId } from './SchedulePickers';
import { ScheduleSection, type PaymentEndRule } from './ScheduleSection';
import './SchedulePaymentCard.css';

export type { PaymentEndRule };

export interface ScheduledPaymentPayload {
  scheduled: boolean;
  startDateUtc: number;
  repeats: string;
  ends: PaymentEndRule;
}

export interface SchedulePaymentCardProps {
  recipientName?: string;
  recipientSubtitle?: string;
  avatarUrl?: string;
  walletLabel?: string;
  currencySymbol?: string;
  amountFormatted?: string;
  balanceAfterFormatted?: string;
  initialDateUtc?: number;
  autoResetMs?: number;
  onConfirm?: (payload: ScheduledPaymentPayload) => void;
}

const DEFAULT_START_UTC = Date.UTC(2026, 10, 19);

const PARENT_PAGE: Partial<Record<SchedulePageId, SchedulePageId>> = {
  start: 'overview',
  startCalendar: 'start',
  repeat: 'overview',
  custom: 'repeat',
  ends: 'overview',
  endCalendar: 'ends',
  count: 'ends',
};

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function SchedulePaymentCard({
  recipientName = 'Bentil Andoh',
  recipientSubtitle = 'Rent · Current account •• 4410',
  avatarUrl,
  walletLabel = 'Personal',
  currencySymbol = '£',
  amountFormatted = '1,200',
  balanceAfterFormatted = '3,010.08',
  initialDateUtc = DEFAULT_START_UTC,
  autoResetMs = 3200,
  onConfirm,
}: SchedulePaymentCardProps): ReactElement {
  const [page, setPage] = useState<SchedulePageId>('instant');
  const [startDateUtc, setStartDateUtc] = useState<number>(initialDateUtc);
  const [repeats, setRepeats] = useState<string>('Never');
  const [ends, setEnds] = useState<PaymentEndRule>({ kind: 'never' });
  const [confirmed, setConfirmed] = useState(false);

  const trayRef = useRef<HTMLDivElement>(null);
  const pendingFocusRef = useRef<string | null>(null);

  const isScheduled = page !== 'instant';
  const isNested = isScheduled && page !== 'overview';
  const actionLabel = confirmed
    ? isScheduled
      ? 'Scheduled'
      : 'Paid'
    : isScheduled
      ? 'Schedule payment'
      : 'Pay now';

  const firstName = recipientName.split(/\s+/)[0] || recipientName;

  const navigateTo = useCallback((nextPage: SchedulePageId, focusTarget: string) => {
    pendingFocusRef.current = focusTarget;
    setPage(nextPage);
  }, []);

  const navigateBack = useCallback(() => {
    const parent = PARENT_PAGE[page];
    if (parent) {
      navigateTo(parent, page);
    }
  }, [page, navigateTo]);

  useEffect(() => {
    if (!isNested || confirmed) return;
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.preventDefault();
        navigateBack();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isNested, confirmed, navigateBack]);

  const selectStartDate = (utc: number): void => {
    setStartDateUtc(utc);
    if (ends.kind === 'date' && ends.date < utc) {
      setEnds({ kind: 'never' });
    }
    navigateTo('overview', 'start');
  };

  const selectRepeat = (label: string): void => {
    setRepeats(label);
    if (label === 'Never') {
      setEnds({ kind: 'never' });
    }
    navigateTo('overview', 'repeat');
  };

  const selectEnds = (rule: PaymentEndRule): void => {
    setEnds(rule);
    navigateTo('overview', 'ends');
  };

  const resetAll = useCallback(() => {
    pendingFocusRef.current = 'toggle';
    setConfirmed(false);
    setPage('instant');
    setStartDateUtc(initialDateUtc);
    setRepeats('Never');
    setEnds({ kind: 'never' });
  }, [initialDateUtc]);

  useEffect(() => {
    if (!confirmed || autoResetMs <= 0) return;
    const timer = window.setTimeout(resetAll, autoResetMs);
    return () => window.clearTimeout(timer);
  }, [confirmed, autoResetMs, resetAll]);

  useLayoutEffect(() => {
    const target = pendingFocusRef.current;
    if (!target) return;
    const selector =
      target === 'toggle'
        ? 'button[role="switch"]'
        : `[data-visible="true"] [data-focus="${target}"]`;
    trayRef.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
    pendingFocusRef.current = null;
  }, [page, confirmed]);

  return (
    <div className="nc-sp-tray" ref={trayRef}>
      <article className="nc-sp-card">
        <header className="nc-sp-recipient">
          <div className="nc-sp-avatar" aria-hidden="true">
            {avatarUrl ? <img src={avatarUrl} alt="" /> : getInitials(recipientName)}
          </div>
          <div className="nc-sp-recipient-copy">
            <h1>Pay {recipientName}</h1>
            <p>{recipientSubtitle}</p>
          </div>
          <span className="nc-sp-wallet">
            <i className="nc-sp-wallet-glyph" aria-hidden="true" />
            {walletLabel}
          </span>
        </header>

        <div className="nc-sp-amount-block">
          <p>Amount</p>
          <div className="nc-sp-amount-line">
            <div className="nc-sp-amount">
              <span>{currencySymbol}</span>
              {amountFormatted}
            </div>
            <div className="nc-sp-balance">
              Balance after
              <strong>
                {currencySymbol}
                {balanceAfterFormatted}
              </strong>
            </div>
          </div>
        </div>

        <ScheduleSection
          page={page}
          isScheduled={isScheduled}
          confirmed={confirmed}
          firstName={firstName}
          currencySymbol={currencySymbol}
          amountFormatted={amountFormatted}
          initialDateUtc={initialDateUtc}
          startDateUtc={startDateUtc}
          repeats={repeats}
          ends={ends}
          onNavigate={navigateTo}
          onBack={navigateBack}
          onSelectStartDate={selectStartDate}
          onSelectRepeat={selectRepeat}
          onSelectEnds={selectEnds}
        />
      </article>

      <footer className="nc-sp-actions">
        <span>
          Paying from <strong>{walletLabel}</strong>
        </span>
        <button
          type="button"
          className="nc-sp-cancel-btn"
          disabled={confirmed}
          onClick={resetAll}
        >
          Cancel
        </button>
        <button
          type="button"
          className="nc-sp-pay-btn"
          disabled={confirmed}
          data-confirmed={confirmed}
          onClick={() => {
            setPage(isScheduled ? 'overview' : 'instant');
            setConfirmed(true);
            onConfirm?.({
              scheduled: isScheduled,
              startDateUtc,
              repeats,
              ends,
            });
          }}
        >
          <span key={actionLabel} className="nc-sp-pay-label">
            {actionLabel}
          </span>
          {confirmed ? <CheckIcon size={14} /> : <ChevronRightIcon size={14} />}
        </button>
      </footer>

      <span className="nc-sp-sr-only" role="status">
        {confirmed ? (isScheduled ? 'Payment scheduled.' : 'Payment sent.') : ''}
      </span>
    </div>
  );
}
