import type { ReactElement } from 'react';
import { MetricSparkCard } from './MetricSparkCard';
import type { ComponentPreviewSpec } from '../SchedulePaymentCard/SchedulePaymentCard.preview';

function SparkGridPreview(): ReactElement {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '14px',
        width: '100%',
        maxWidth: '680px',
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
  );
}

export const previewConfig: ComponentPreviewSpec = {
  previewScale: 0.92,
  variants: [
    {
      id: 'single',
      label: '单卡趋势',
      render: (): ReactElement => (
        <div style={{ width: '280px' }}>
          <MetricSparkCard
            label="本周正确率"
            value="84.6%"
            delta="+4.2%"
            trend="up"
            series={[72, 75, 74, 79, 81, 80, 84.6]}
          />
        </div>
      ),
    },
    {
      id: 'grid',
      label: '三卡并列',
      render: (): ReactElement => <SparkGridPreview />,
    },
  ],
};
