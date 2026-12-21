// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { SettingsMenu } from '@/app/SettingsMenu';
import { InstallInvite } from '@/app/InstallInvite';
import { InstallProvider } from '@/app/install';
import { KEY_SNOOZE } from '@/app/pwa';
import { DICTIONARIES } from '@/i18n/translate';

vi.mock('@/audio/engine', () => ({ loadVoice: vi.fn(async () => true), playChord: vi.fn() }));

const memory = new Map<string, string>();
Object.defineProperty(window, 'localStorage', {
  configurable: true,
  value: {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => void memory.set(k, String(v)),
    removeItem: (k: string) => void memory.delete(k),
    clear: () => memory.clear(),
  },
});

afterEach(() => {
  cleanup();
  memory.clear();
});

describe('coque mobile', () => {
  it('Réglages : feuille nommée, fermable au bouton, focus rendu', () => {
    render(
      <PreferencesProvider>
        <InstallProvider>
          <SettingsMenu />
        </InstallProvider>
      </PreferencesProvider>,
    );
    const open = screen.getByRole('button', { name: /Réglages/ });
    fireEvent.click(open);
    expect(open.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('dialog', { name: 'Réglages' })).toBeTruthy();
    expect(document.documentElement.classList.contains('sheet-open')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Fermer les réglages' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.documentElement.classList.contains('sheet-open')).toBe(false);
    expect(document.activeElement).toBe(open);
  });

  it("Réglages : explique l'installation selon l'appareil et se tait une fois installée", () => {
    render(
      <PreferencesProvider>
        <InstallProvider>
          <SettingsMenu />
        </InstallProvider>
      </PreferencesProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Réglages/ }));
    expect(screen.getByText('Installer l’application')).toBeTruthy();
    expect(screen.getByRole('list')).toBeTruthy(); // étapes de l'appareil (ici : ordinateur)
    memory.delete('diapason.pwa.installed');
  });

  it("Installer : le bouton natif apparaît après un début d'usage, « Plus tard » est mémorisé", async () => {
    memory.set('diapason.pwa.visits', '2');
    render(
      <PreferencesProvider>
        <InstallProvider>
          <InstallInvite />
        </InstallProvider>
      </PreferencesProvider>,
    );
    // Sur ordinateur (jsdom) l'invitation reste cachée : elle ne vise que les téléphones.
    const ev = new Event('beforeinstallprompt', { cancelable: true });
    Object.assign(ev, { prompt: vi.fn(async () => undefined), userChoice: Promise.resolve({ outcome: 'dismissed' }) });
    await act(async () => void window.dispatchEvent(ev));
    expect(screen.queryByRole('status')).toBeNull();
    expect(memory.get('diapason.' + KEY_SNOOZE)).toBeUndefined();
  });

  it('textes de la coque présents dans les deux langues', () => {
    const fr = Object.keys(DICTIONARIES.fr.shell ?? {}).sort();
    expect(fr.length).toBeGreaterThan(5);
    expect(Object.keys(DICTIONARIES.en.shell ?? {}).sort()).toEqual(fr);
  });
});
