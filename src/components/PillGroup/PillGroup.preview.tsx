import { useState, type ReactElement } from 'react';
import { PillGroup } from './PillGroup';
import type { ComponentPreviewSpec } from '../SchedulePaymentCard/SchedulePaymentCard.preview';

function PillInteractivePreview({ size }: { size: 'sm' | 'md' }): ReactElement {
  const [value, setValue] = useState<'all' | 'review' | 'mastered'>('all');
  return (
    <PillGroup
      size={size}
      value={value}
      onChange={setValue}
      options={[
        { value: 'all', label: '全部', count: 42 },
        { value: 'review', label: '待复盘', count: 12 },
        { value: 'mastered', label: '已掌握', count: 30 },
      ]}
    />
  );
}

export const previewConfig: ComponentPreviewSpec = {
  previewScale: 1,
  variants: [
    {
      id: 'md',
      label: '标准尺寸',
      render: (): ReactElement => <PillInteractivePreview size="md" />,
    },
    {
      id: 'sm',
      label: '紧凑尺寸',
      render: (): ReactElement => <PillInteractivePreview size="sm" />,
    },
  ],
};
