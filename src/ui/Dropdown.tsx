import { useEffect, useId, useRef, useState } from 'react';

export interface DropdownOption<T extends string | number> {
  value: T;
  label: string;
}

interface Props<T extends string | number> {
  value: T;
  options: DropdownOption<T>[];
  onChange: (v: T) => void;
  /** Nom accessible (le libellé de la ligne). */
  label: string;
  id?: string;
  busy?: boolean;
}

/**
 * Liste déroulante sur mesure (la liste native ne suit pas le design) : un bouton « pilule » qui ouvre
 * une petite carte « papier » sous lui. Clavier : flèches, Début/Fin, Entrée/Espace, Échap ; la lettre tapée saute à l'option.
 */
export function Dropdown<T extends string | number>({ value, options, onChange, label, id, busy }: Props<T>) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const uid = useId();
  const current = options.findIndex((o) => o.value === value);

  const show = () => {
    setActive(Math.max(0, current));
    setOpen(true);
  };
  const close = (focusBack = true) => {
    setOpen(false);
    if (focusBack) btn.current?.focus({ preventScroll: true });
  };
  const choose = (i: number) => {
    const o = options[i];
    if (o) onChange(o.value);
    close();
  };

  useEffect(() => {
    if (!open) return;
    list.current?.focus({ preventScroll: true });
    list.current?.scrollIntoView?.({ block: 'nearest' });
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  }, [open]);

  const onKey = (e: React.KeyboardEvent) => {
    const n = options.length;
    if (e.key === 'ArrowDown') setActive((a) => (a + 1) % n);
    else if (e.key === 'ArrowUp') setActive((a) => (a - 1 + n) % n);
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(n - 1);
    else if (e.key === 'Enter' || e.key === ' ') choose(active);
    else if (e.key === 'Escape') {
      close();
      e.stopPropagation(); // ne ferme que la liste, pas tout le menu
    } else if (e.key === 'Tab') close(false);
    else if (e.key.length === 1) {
      const i = options.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()));
      if (i >= 0) setActive(i);
    } else return;
    e.preventDefault();
  };

  return (
    <div className="dd" ref={root} data-open={open}>
      <button
        ref={btn}
        id={id}
        type="button"
        className="dd-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${uid}-list`}
        aria-label={`${label} : ${options[current]?.label ?? ''}`}
        aria-busy={busy}
        onClick={() => (open ? close(false) : show())}
        onKeyDown={(e) => {
          if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
            e.preventDefault();
            show();
          }
        }}
      >
        <span>{options[current]?.label}</span>
        <svg viewBox="0 0 10 6" width="10" height="6" aria-hidden="true">
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <ul
          ref={list}
          id={`${uid}-list`}
          className="dd-list"
          role="listbox"
          aria-label={label}
          tabIndex={-1}
          aria-activedescendant={`${uid}-o${active}`}
          onKeyDown={onKey}
        >
          {options.map((o, i) => (
            <li
              key={String(o.value)}
              id={`${uid}-o${i}`}
              role="option"
              aria-selected={i === current}
              data-active={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(i)}
            >
              <span>{o.label}</span>
              {i === current && (
                <svg viewBox="0 0 12 10" width="12" height="10" aria-hidden="true">
                  <path
                    d="M1 5l3.5 3.5L11 1.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
