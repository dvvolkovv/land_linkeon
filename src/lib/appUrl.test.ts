import { describe, expect, it, vi } from 'vitest';

vi.mock('i18next', () => ({ default: { resolvedLanguage: 'en', language: 'en' } }));
vi.mock('./attribution', () => ({ getAttribution: () => ({ utm_source: 'vk', ref: 'abc' }) }));

import { appUrl, loginUrl } from './appUrl';

// «Войти» на лендинге вела на тот же адрес, что и «Начать», — а там новое
// устройство встречает проба без входа: человек хотел войти и видел чат с
// Романом. ?login=1 кабинет понимает как «сразу экран входа» (spirits_front,
// decideUnauthEntry: loginRequested).
describe('loginUrl — кнопки «Войти»', () => {
  it('ведёт в кабинет с ?login=1', () => {
    const url = new URL(loginUrl());
    expect(url.origin).toBe('https://my.linkeon.io');
    expect(url.searchParams.get('login')).toBe('1');
  });

  it('метки привлечения и язык доезжают, как у appUrl', () => {
    const url = new URL(loginUrl());
    expect(url.searchParams.get('utm_source')).toBe('vk');
    expect(url.searchParams.get('ref')).toBe('abc');
    expect(url.searchParams.get('lang')).toBe('en');
  });

  it('обычный appUrl — без login (кнопки «Начать» ведут в пробу)', () => {
    expect(new URL(appUrl()).searchParams.has('login')).toBe(false);
  });
});
