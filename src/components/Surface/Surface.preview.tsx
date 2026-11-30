import type { ReactElement } from 'react';
import { Surface } from './Surface';
import type { ComponentPreviewSpec } from '../SchedulePaymentCard/SchedulePaymentCard.preview';

function SurfaceHierarchyPreview(): ReactElement {
  return (
    <Surface tone="L0" padding="md" style={{ width: '280px', display: 'grid', gap: '10px' }}>
      <Surface tone="L1" padding="sm" style={{ display: 'grid', gap: '8px' }}>
        <Surface tone="L2" padding="sm">
          <div style={{ fontWeight: 600, fontSize: '13px' }}>L2 前景纸卡</div>
          <div style={{ fontSize: '12px', color: 'var(--color-text-meta)', marginTop: '2px' }}>
            核心信息承载面
          </div>
        </Surface>
        <Surface tone="sunken" padding="sm">
          <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
            Sunken 凹槽位
          </div>
        </Surface>
      </Surface>
    </Surface>
  );
}

export const previewConfig: ComponentPreviewSpec = {
  previewScale: 0.9,
  variants: [
    {
      id: 'hierarchy',
      label: '四阶层次',
      render: (): ReactElement => <SurfaceHierarchyPreview />,
    },
    {
      id: 'single-l2',
      label: 'L2 单卡',
      render: (): ReactElement => (
        <Surface tone="L2" padding="lg" style={{ width: '260px' }}>
          <div style={{ fontWeight: 600 }}>L2 Elevation Card</div>
          <div style={{ fontSize: '12.5px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            OKLCH 自适应前景表面
          </div>
        </Surface>
      ),
    },
  ],
};
