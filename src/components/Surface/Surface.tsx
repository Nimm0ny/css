import type { HTMLAttributes, ReactNode } from 'react';

export type SurfaceTone = 'L0' | 'L1' | 'L2' | 'sunken';

export interface SurfaceProps extends HTMLAttributes<HTMLDivElement> {
  /** Visual elevation tier following the L0/L1/L2/sunken surface hierarchy. */
  tone?: SurfaceTone;
  /** Optional inner padding preset. */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const PADDING_MAP: Record<NonNullable<SurfaceProps['padding']>, string> = {
  none: '0',
  sm: 'var(--space-3)',
  md: 'var(--space-4)',
  lg: 'var(--space-6)',
};

/** Layer-aware container primitive that adapts automatically to light, paper, and dark themes. */
export function Surface({
  tone = 'L2',
  padding = 'md',
  className,
  style,
  children,
  ...rest
}: SurfaceProps) {
  const mergedClassName = className ? `nc-surface ${className}` : 'nc-surface';

  return (
    <div
      data-tone={tone}
      className={mergedClassName}
      style={{ padding: PADDING_MAP[padding], ...style }}
      {...rest}
    >
      {children}
    </div>
  );
}
