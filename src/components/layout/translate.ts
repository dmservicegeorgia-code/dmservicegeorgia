/**
 * Live page translation through the Google Translate website element.
 * Georgian is the source language; EN / RU are machine-translated on the fly.
 * The Google script is only downloaded when a visitor picks EN or RU, so the
 * default (Georgian) site stays exactly as fast as before.
 */
export type Lang = 'ka' | 'en' | 'ru';
export const LANGS: Lang[] = ['ka', 'en', 'ru'];

const COOKIE = 'googtrans';

export function currentLang(): Lang {
  const m = document.cookie.match(/(?:^|;\s*)googtrans=\/ka\/(en|ru)/);
  return (m?.[1] as Lang | undefined) ?? 'ka';
}

function writeCookie(value: string, maxAge: number) {
  const host = location.hostname;
  const domains = ['', host, host.split('.').slice(-2).join('.')].filter((d, i, a) => a.indexOf(d) === i);
  for (const d of domains) {
    document.cookie = `${COOKIE}=${value}; path=/; max-age=${maxAge}${d && d !== 'localhost' && !/^[\d.]+$/.test(d) ? `; domain=.${d}` : ''}`;
  }
}

/** Switch language: Google reads the cookie on load, so a reload applies it cleanly everywhere. */
export function setLang(lang: Lang) {
  if (lang === currentLang()) return;
  if (lang === 'ka') writeCookie('', 0);
  else writeCookie(`/ka/${lang}`, 60 * 60 * 24 * 365);
  location.reload();
}

/**
 * Google Translate swaps text nodes for <font> wrappers, which can make React's
 * DOM updates throw ("removeChild … not a child"). Tolerate those cases — the
 * standard workaround from the React issue tracker (facebook/react#11538).
 */
function patchDomForTranslation() {
  const proto = Node.prototype as Node & { __gtPatched?: boolean };
  if (proto.__gtPatched) return;
  proto.__gtPatched = true;
  const remove = proto.removeChild;
  proto.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return remove.call(this, child) as T;
  };
  const insert = proto.insertBefore;
  proto.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) return insert.call(this, node, null) as T;
    return insert.call(this, node, ref) as T;
  };
}

let started = false;
/** Called once on startup: loads Google Translate only if EN/RU was chosen. */
export function initTranslation() {
  if (started || currentLang() === 'ka') return;
  started = true;
  patchDomForTranslation();
  document.documentElement.classList.add('gt-active');
  const host = document.createElement('div');
  host.id = 'gt-el';
  host.style.display = 'none';
  document.body.appendChild(host);
  const w = window as unknown as Record<string, unknown>;
  w.googleTranslateElementInit = () => {
    const g = (w.google as { translate: { TranslateElement: new (o: object, id: string) => unknown } }).translate;
    new g.TranslateElement({ pageLanguage: 'ka', includedLanguages: 'en,ru', autoDisplay: false }, 'gt-el');
  };
  const s = document.createElement('script');
  s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  s.async = true;
  document.body.appendChild(s);
}
