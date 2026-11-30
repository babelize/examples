// @babelize-generated locale index: rewritten by Babelize on every run, edit the JSON files instead.
import enMessages from './en.json';
import deMessages from './de.json';
import esMessages from './es.json';
import frMessages from './fr.json';
import hiMessages from './hi.json';
import itMessages from './it.json';
import jaMessages from './ja.json';
import koMessages from './ko.json';
import ptBRMessages from './pt-BR.json';

// Hermes has no Intl.PluralRules: without it plurals render as raw ICU text.
if (typeof Intl.PluralRules === 'undefined') {
  require('@formatjs/intl-getcanonicallocales/polyfill.js');
  require('@formatjs/intl-locale/polyfill.js');
  require('@formatjs/intl-pluralrules/polyfill.js');
  require('@formatjs/intl-pluralrules/locale-data/en.js');
  require('@formatjs/intl-pluralrules/locale-data/de.js');
  require('@formatjs/intl-pluralrules/locale-data/es.js');
  require('@formatjs/intl-pluralrules/locale-data/fr.js');
  require('@formatjs/intl-pluralrules/locale-data/hi.js');
  require('@formatjs/intl-pluralrules/locale-data/it.js');
  require('@formatjs/intl-pluralrules/locale-data/ja.js');
  require('@formatjs/intl-pluralrules/locale-data/ko.js');
  require('@formatjs/intl-pluralrules/locale-data/pt.js');
}

export const resources = {
  "en": { translation: enMessages },
  "de": { translation: deMessages },
  "es": { translation: esMessages },
  "fr": { translation: frMessages },
  "hi": { translation: hiMessages },
  "it": { translation: itMessages },
  "ja": { translation: jaMessages },
  "ko": { translation: koMessages },
  "pt-BR": { translation: ptBRMessages },
};
