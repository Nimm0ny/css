import type { Meta, StoryObj } from '@storybook/react-vite';
import { MetricSparkCard } from './MetricSparkCard';

const meta = {
  title: 'Components/MetricSparkCard',
  component: MetricSparkCard,
  tags: ['autodocs'],
  argTypes: {
    trend: {
      control: 'inline-radio',
      options: ['up', 'down', 'neutral'],
    },
  },
} satisfies Meta<typeof MetricSparkCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AccuracyTrend: Story = {
  args: {
    label: '本周正确率',
    value: '84.6%',
    delta: '+4.2%',
    trend: 'up',
    series: [72, 75, 74, 79, 81, 80, 84.6],
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '300px' }}>
        <Story />
      </div>
    ),
  ],
};

export const GridOverview: Story = {
  args: {
    label: '本周正确率',
    value: '84.6%',
    series: [72, 75, 74, 79, 81, 80, 84.6],
  },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px',
        maxWidth: '760px',
      }}
    >
      <MetricSparkCard
        label="本周正确率"
        value="84.6%"
        delta="+4.2%"
        trend="up"
        series={[72, 75, 74, 79, 81, 80, 84.6]}
      />
      <MetricSparkCard
        label="日均刷题"
        value={68}
        unit="题 / 天"
        delta="-5%"
        trend="down"
        series={[80, 76, 74, 70, 72, 65, 68]}
      />
      <MetricSparkCard
        label="连续打卡"
        value={14}
        unit="天"
        delta="稳定"
        trend="neutral"
        series={[8, 9, 10, 11, 12, 13, 14]}
      />
    </div>
  ),
};
