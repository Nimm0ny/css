import type { ReactElement } from 'react';
import { SchedulePaymentCard } from './SchedulePaymentCard';

export interface ComponentVariantSpec {
  id: string;
  label: string;
  render: () => ReactElement;
}

export interface ComponentPreviewSpec {
  previewScale: number;
  variants: readonly ComponentVariantSpec[];
}

export const previewConfig: ComponentPreviewSpec = {
  previewScale: 0.62,
  variants: [
    {
      id: 'motion-study',
      label: '原版英镑',
      render: (): ReactElement => <SchedulePaymentCard />,
    },
    {
      id: 'cny-retainer',
      label: '人民币定制',
      render: (): ReactElement => (
        <SchedulePaymentCard
          recipientName="Lin Chen"
          recipientSubtitle="Design retainer · Checking •• 8821"
          walletLabel="Studio"
          currencySymbol="¥"
          amountFormatted="8,500"
          balanceAfterFormatted="42,150.00"
        />
      ),
    },
  ],
};
