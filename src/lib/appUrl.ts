// Строит URL на приложение my.linkeon.io, ПРОБРАСЫВАЯ метки привлечения
// (utm_* / ref) из текущего URL лендинга. Без этого реклама неизмерима: метка
// остаётся на лендинге, а eventsClient приложения её не видит → атрибуция
// рвётся на стыке лендинг→app (бэклог d5245dce, 1a5adfbc).
import i18n from 'i18next';
import { getAttribution } from './attribution';

const APP = 'https://my.linkeon.io';

export function appUrl(path = '/', extra?: Record<string, string>): string {
  try {
    const url = new URL(path, APP);
    // Метки берём из persistAttribution() (URL → localStorage), а не из «живого»
    // URL: CTA строится при загрузке и кликается позже, когда query-string мог
    // уже потеряться (скролл/якорь/перезагрузка) → метка не доезжала до app.
    const here = getAttribution();
    for (const [k, v] of Object.entries(here)) {
      if (v) url.searchParams.set(k, v);
    }
    // extra (напр. utm_content под конкретный CTA-блок) не перетирает реальную метку.
    if (extra) for (const [k, v] of Object.entries(extra)) {
      if (!url.searchParams.has(k)) url.searchParams.set(k, v);
    }
    // Пробрасываем сегмент персоны (?seg=biz/creator), чтобы онбординг приложения
    // показал сообщение под ту же персону, что и реклама/лендinг (message-match
    // → выше конверсия в регистрацию). Цены/флоу те же.
    // В пререндере окна нет: в статику уезжает дефолтный вариант ссылки,
    // сегмент подставится на клиенте при первом же рендере.
    const seg = typeof window === 'undefined'
      ? null
      : new URLSearchParams(window.location.search).get('seg');
    if (seg && !url.searchParams.has('seg')) url.searchParams.set('seg', seg);

    // Язык. Лендинг на linkeon.io, приложение на my.linkeon.io — это разные
    // origin, и localStorage между ними НЕ общий. Выбранный здесь язык доедет
    // до приложения только параметром в ссылке: иначе его детектор посмотрит в
    // пустой localStorage чужого домена, затем в navigator, и англоязычный
    // посетитель с русским браузером получит русскую страницу.
    //
    // Читаем на момент вызова, а не при импорте модуля: CTA должен строиться в
    // рендере, чтобы переключение языка на лендинге меняло и ссылку.
    const lang = i18n.resolvedLanguage || i18n.language;
    if (lang && !url.searchParams.has('lang')) {
      // Только базовый код: приложение знает ru/en/es/de/fr/zh/pt, а не ru-RU.
      url.searchParams.set('lang', lang.split('-')[0]);
    }

    return url.toString();
  } catch {
    return APP;
  }
}

// Кнопки «Войти». Без ?login=1 новое устройство встречает в кабинете проба
// без входа (чат с Романом), хотя человек нажал именно «Войти». Кабинет
// понимает ?login=1 как «сразу экран входа» (spirits_front,
// decideUnauthEntry: loginRequested). Кнопки «Начать» ведут на appUrl() —
// туда, где проба.
export function loginUrl(): string {
  return appUrl('/', { login: '1' });
}
