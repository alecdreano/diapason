// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PreferencesProvider } from '@/app/preferences';
import { Modal } from '@/ui/Modal';
import { ParamPill } from '@/ui/ParamPill';

const screenIs = (compact: boolean) =>
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: compact && query.includes('max-width: 860px'),
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));

const pill = (
  <ParamPill label="Position" value="Ouverte">
    {(close) => (
      <button type="button" onClick={close}>
        Barré
      </button>
    )}
  </ParamPill>
);
const open = () => fireEvent.click(document.querySelector('.pp-btn') as HTMLElement);

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('choix d’un paramètre : la couche où il s’ouvre', () => {
  it('sous 860 px : un <dialog> modal, donc au-dessus de la barre du bas', () => {
    screenIs(true);
    const showModal = vi.fn(function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    });
    HTMLDialogElement.prototype.showModal = showModal;
    try {
      render(<PreferencesProvider>{pill}</PreferencesProvider>);
      open();
      expect(showModal).toHaveBeenCalledOnce();
      expect(document.querySelector('dialog.sheet[open] .pp-pop')).not.toBeNull();
      fireEvent.click(document.querySelector('.sheet-panel button:not(.pp-close)') as HTMLElement);
      expect(document.querySelector('.sheet')).toBeNull();
    } finally {
      delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).showModal;
    }
  });

  it('sur grand écran : une petite fenêtre sous la pastille', () => {
    screenIs(false);
    render(<PreferencesProvider>{pill}</PreferencesProvider>);
    open();
    expect(document.querySelector('.sheet')).toBeNull();
    expect(document.querySelector('.pp-float[role="dialog"]')).not.toBeNull();
  });

  it.each([true, false])('dans une fenêtre, Échap et le fond ne ferment que le choix (compact : %s)', (compact) => {
    screenIs(compact);
    const onClose = vi.fn();
    render(
      <PreferencesProvider>
        <Modal open onClose={onClose} title="Dictionnaire">
          {pill}
        </Modal>
      </PreferencesProvider>,
    );
    open();
    // preventDefault sur Échap : le navigateur ne ferme alors pas le <dialog> qui contient le choix
    expect(fireEvent.keyDown(document.body, { key: 'Escape' })).toBe(false);
    expect(document.querySelector('.pp-pop')).toBeNull();

    if (compact) {
      open();
      const sheet = document.querySelector('.sheet') as HTMLElement;
      fireEvent(sheet, new Event('cancel', { bubbles: false, cancelable: true }));
      expect(document.querySelector('.pp-pop')).toBeNull();
      open();
      fireEvent.click(document.querySelector('.sheet') as HTMLElement);
      expect(document.querySelector('.pp-pop')).toBeNull();
    }
    expect(onClose).not.toHaveBeenCalled();
  });
});
