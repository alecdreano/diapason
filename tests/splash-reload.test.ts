// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SPLASH_SKIP_KEY } from '../src/app/splash';
import { reloadOnUpdate } from '../src/app/swReload';

const root = document.documentElement;
const container = (controller: object | null) => {
  const target = new EventTarget();
  return Object.assign(target, { controller: controller as ServiceWorker | null });
};
const change = (sw: EventTarget) => sw.dispatchEvent(new Event('controllerchange'));

beforeEach(() => root.classList.remove('splash-on'));
afterEach(() => sessionStorage.clear());

describe('rechargement après mise à jour', () => {
  it('ne recharge pas à la première installation, puis recharge à la mise à jour suivante', () => {
    const sw = container(null);
    const reload = vi.fn();
    reloadOnUpdate(sw, reload);
    change(sw);
    expect(reload).not.toHaveBeenCalled();
    change(sw);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('attend la fin de l’écran d’ouverture, et ne recharge qu’une fois', () => {
    const sw = container({});
    const reload = vi.fn();
    reloadOnUpdate(sw, reload);
    root.classList.add('splash-on');
    change(sw);
    change(sw);
    expect(reload).not.toHaveBeenCalled();
    root.classList.remove('splash-on');
    window.dispatchEvent(new Event('diapason:splash-end'));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('le script de tête d’index.html saute l’ouverture une seule fois après un rechargement', () => {
    const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');
    const head = /<script>([\s\S]*?)<\/script>/.exec(html)![1]!;
    const launch = () => {
      root.classList.remove('splash-on');
      new Function(head)();
      return root.classList.contains('splash-on');
    };
    sessionStorage.setItem(SPLASH_SKIP_KEY, '1');
    expect(launch()).toBe(false);
    expect(launch()).toBe(true);
  });
});
