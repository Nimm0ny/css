import { useState, type ReactElement } from 'react';
import {
  MetricSparkCard,
  PillGroup,
  SchedulePaymentCard,
  Surface,
} from '@nimm0ny/css';
import registryData from '../registry.json';

export type CatalogCategory = 'motion' | 'primitives' | 'charts';

export interface CatalogVariant {
  id: string;
  label: string;
  render: () => ReactElement;
}

export interface CatalogItem {
  issue: string;
  name: string;
  titleZh: string;
  category: CatalogCategory;
  tags: readonly string[];
  description: string;
  files: readonly string[];
  cssVars: readonly string[];
  dependencies: readonly string[];
  previewScale: number;
  variants: readonly CatalogVariant[];
}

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

const PREVIEW_CONFIG: Record<
  string,
  { previewScale: number; variants: readonly CatalogVariant[] }
> = {
  SchedulePaymentCard: {
    previewScale: 0.62,
    variants: [
      {
        id: 'motion-study',
        label: '原版英镑',
        render: () => <SchedulePaymentCard />,
      },
      {
        id: 'cny-retainer',
        label: '人民币定制',
        render: () => (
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
  },
  PillGroup: {
    previewScale: 1,
    variants: [
      {
        id: 'md',
        label: '标准尺寸',
        render: () => <PillInteractivePreview size="md" />,
      },
      {
        id: 'sm',
        label: '紧凑尺寸',
        render: () => <PillInteractivePreview size="sm" />,
      },
    ],
  },
  MetricSparkCard: {
    previewScale: 0.92,
    variants: [
      {
        id: 'single',
        label: '单卡趋势',
        render: () => (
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
        render: () => <SparkGridPreview />,
      },
    ],
  },
  Surface: {
    previewScale: 0.9,
    variants: [
      {
        id: 'hierarchy',
        label: '四阶层次',
        render: () => <SurfaceHierarchyPreview />,
      },
      {
        id: 'single-l2',
        label: 'L2 单卡',
        render: () => (
          <Surface tone="L2" padding="lg" style={{ width: '260px' }}>
            <div style={{ fontWeight: 600 }}>L2 Elevation Card</div>
            <div style={{ fontSize: '12.5px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              OKLCH 自适应前景表面
            </div>
          </Surface>
        ),
      },
    ],
  },
};

export const CATEGORY_LABELS: Record<CatalogCategory, string> = {
  motion: '动效交互',
  primitives: '基础原语',
  charts: '数据图表',
};

export const CATALOG_ITEMS: readonly CatalogItem[] = registryData.components.map((entry) => {
  const config = PREVIEW_CONFIG[entry.name] ?? {
    previewScale: 1,
    variants: [{ id: 'default', label: '默认', render: () => <div>{entry.name}</div> }],
  };
  return {
    issue: entry.issue,
    name: entry.name,
    titleZh: entry.titleZh,
    category: entry.category as CatalogCategory,
    tags: entry.tags,
    description: entry.description,
    files: entry.files,
    cssVars: entry.cssVars,
    dependencies: entry.dependencies,
    previewScale: config.previewScale,
    variants: config.variants,
  };
});

export const ALL_TAGS: readonly string[] = Array.from(
  new Set(CATALOG_ITEMS.flatMap((item) => item.tags)),
);
