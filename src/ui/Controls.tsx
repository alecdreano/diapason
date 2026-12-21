import type { ReactNode } from 'react';
import './ui-mobile.css';

interface Option<T extends string | number> {
  value: T;
  label: ReactNode;
  /** Option visible mais non sélectionnable (ex. altération impossible pour cette note). */
  disabled?: boolean;
}

/** Choix exclusif sous forme de « pilule » segmentée. */
export function Segmented<T extends string | number>(props: {
  options: readonly Option<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="seg" role="group" aria-label={props.label}>
      {props.options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === props.value}
          disabled={o.disabled}
          onClick={() => props.onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Choix exclusif sous forme de pastilles (fondamentales, gammes…). */
export function ChipGroup<T extends string | number>(props: {
  options: readonly Option<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  square?: boolean;
}) {
  return (
    <div className="chips" role="group" aria-label={props.label}>
      {props.options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={'chip' + (props.square ? ' sq' : '')}
          aria-pressed={o.value === props.value}
          onClick={() => props.onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Choix multiple sous forme de pastilles. */
export function MultiChips<T extends string | number>(props: {
  options: readonly Option<T>[];
  value: readonly T[];
  onToggle: (v: T) => void;
  label: string;
}) {
  return (
    <div className="chips" role="group" aria-label={props.label}>
      {props.options.map((o) => (
        <button
          key={o.value}
          type="button"
          className="chip sq"
          aria-pressed={props.value.includes(o.value)}
          onClick={() => props.onToggle(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
