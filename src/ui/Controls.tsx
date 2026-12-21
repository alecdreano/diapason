import type { ReactNode } from 'react';
import './ui-mobile.css';
import { ParamPill } from './ParamPill';

interface Option<T extends string | number> {
  value: T;
  label: ReactNode;
  /** Option visible mais non sélectionnable (ex. altération impossible pour cette note). */
  disabled?: boolean;
}

/**
 * Choix exclusif sous forme de « pilule » segmentée.
 * Avec `pill`, le choix est replié dans une pastille « Étiquette · valeur » qui s'ouvre à la demande (gain de place).
 */
export function Segmented<T extends string | number>(props: {
  options: readonly Option<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  pill?: boolean;
}) {
  const inner = (close?: () => void) => (
    <div className="seg" role="group" aria-label={props.label}>
      {props.options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === props.value}
          disabled={o.disabled}
          onClick={() => {
            props.onChange(o.value);
            close?.();
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
  if (!props.pill) return inner();
  const current = props.options.find((o) => o.value === props.value);
  return (
    <ParamPill label={props.label} value={current?.label ?? '—'}>
      {(close) => inner(close)}
    </ParamPill>
  );
}

/** Choix exclusif sous forme de pastilles (fondamentales, gammes…). Avec `pill`, replié dans une pastille qui s'ouvre à la demande. */
export function ChipGroup<T extends string | number>(props: {
  options: readonly Option<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  square?: boolean;
  pill?: boolean;
}) {
  const inner = (close?: () => void) => (
    <div className="chips" role="group" aria-label={props.label}>
      {props.options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={'chip' + (props.square ? ' sq' : '')}
          aria-pressed={o.value === props.value}
          onClick={() => {
            props.onChange(o.value);
            close?.();
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
  if (!props.pill) return inner();
  const current = props.options.find((o) => o.value === props.value);
  return (
    <ParamPill label={props.label} value={current?.label ?? '—'}>
      {(close) => inner(close)}
    </ParamPill>
  );
}

/** Choix multiple sous forme de pastilles. Avec `pill`, replié dans une pastille (`summary` = valeur affichée). */
export function MultiChips<T extends string | number>(props: {
  options: readonly Option<T>[];
  value: readonly T[];
  onToggle: (v: T) => void;
  label: string;
  pill?: boolean;
  summary?: ReactNode;
}) {
  const inner = (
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
  if (!props.pill) return inner;
  return (
    <ParamPill label={props.label} value={props.summary ?? `${props.value.length}/${props.options.length}`}>
      {() => inner}
    </ParamPill>
  );
}
