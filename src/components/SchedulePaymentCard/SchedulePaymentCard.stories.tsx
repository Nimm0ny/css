import type { Meta, StoryObj } from '@storybook/react-vite';
import { SchedulePaymentCard } from './SchedulePaymentCard';

const meta = {
  title: 'Components/SchedulePaymentCard',
  component: SchedulePaymentCard,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof SchedulePaymentCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MotionStudy: Story = {
  args: {
    recipientName: 'Bentil Andoh',
    recipientSubtitle: 'Rent · Current account •• 4410',
    walletLabel: 'Personal',
    currencySymbol: '£',
    amountFormatted: '1,200',
    balanceAfterFormatted: '3,010.08',
  },
};

export const CustomCurrency: Story = {
  args: {
    recipientName: 'Lin Chen',
    recipientSubtitle: 'Design retainer · Checking •• 8821',
    walletLabel: 'Studio',
    currencySymbol: '¥',
    amountFormatted: '8,500',
    balanceAfterFormatted: '42,150.00',
  },
};
