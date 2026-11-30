import { useRef, type KeyboardEvent } from 'react';
import './PillGroup.css';

export interface PillOption<T extends string = string> {
  value: T;
  label: string;
  count?: number;
}

export interface PillGroupProps<T extends string = string> {
  options: readonly PillOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  ariaLabel?: string;
}

/** Accessible segmented capsule selector with spring press feedback and 44px touch target. */
export function PillGroup<T extends string = string>({
  options,
  value,
  onChange,
  size = 'md',
  ariaLabel = 'Options',
}: PillGroupProps<T>) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
    if (options.length === 0) return;

    let nextIndex = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % options.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + options.length) % options.length;
    }

    if (nextIndex >= 0) {
      event.preventDefault();
      const nextOption = options[nextIndex];
      if (nextOption) {
        onChange(nextOption.value);
        buttonRefs.current[nextIndex]?.focus();
      }
    }
  };

  return (
    <div
      className="nc-pill-group"
      data-size={size}
      role="radiogroup"
      aria-label={ariaLabel}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            className="nc-pill-item nc-focus-ring"
            onClick={() => onChange(option.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
          >
            <span>{option.label}</span>
            {option.count !== undefined && (
              <span className="nc-pill-count">{option.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
