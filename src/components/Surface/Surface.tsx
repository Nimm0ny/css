import type { HTMLAttributes, ReactElement, ReactNode } from 'react';

export type SurfaceTone = 'L0' | 'L1' | 'L2' | 'sunken';
export type SurfacePadding = 'none' | 'sm' | 'md' | 'lg';

export interface SurfaceProps extends HTMLAttributes<HTMLDivElement> {
  tone?: SurfaceTone;
  padding?: SurfacePadding;
  children: ReactNode;
}

const PADDING_MAP: Record<SurfacePadding, string> = {
  none: '0',
  sm: 'var(--space-3)',
  md: 'var(--space-4)',
  lg: 'var(--space-6)',
};

export function Surface({
  tone = 'L2',
  padding = 'md',
  className,
  style,
  children,
  ...rest
}: SurfaceProps): ReactElement {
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
