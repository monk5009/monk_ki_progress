import type { LanguageCode } from '../types/registry';

export interface UiStrings {
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  navAllTools: string;
  navCategories: string;
  navGuides: string;
  navSaved: string;
  installApp: string;
  browseCategories: string;
  readyToolsTitle: string;
  readyToolsSubtitle: string;
  savedToolsTitle: string;
  recentToolsTitle: string;
  tryLabel: string;
  noResultsTitle: string;
  noResultsDesc: string;
  clear: string;
  copyResult: string;
  copied: string;
  reset: string;
  share: string;
  save: string;
  saved: string;
  relatedTools: string;
  feedbackPrompt: string;
  feedbackYes: string;
  feedbackNo: string;
  privacyLine: string;
  howToUse: string;
  examples: string;
  limitations: string;
  comingSoon: string;
}

export const LANGUAGE_META: Record<LanguageCode, { label: string; nativeLabel: string; locale: string }> = {
  en: { label: 'English', nativeLabel: 'English', locale: 'en-US' },
  hi: { label: 'Hindi (Beta)', nativeLabel: 'हिन्दी', locale: 'en-IN' },
  es: { label: 'Spanish (Beta)', nativeLabel: 'Español', locale: 'es-ES' },
};

const EN: UiStrings = {
  heroTitle: 'Everyday Problems. Simple Solutions.',
  heroSubtitle: 'Free, fast and easy-to-use tools that help you get things done.',
  searchPlaceholder: 'What do you want to do today?',
  navAllTools: 'All Tools',
  navCategories: 'Categories',
  navGuides: 'Guides',
  navSaved: 'Saved',
  installApp: 'Install App',
  browseCategories: 'Browse all 26 categories',
  readyToolsTitle: 'Ready to use right now',
  readyToolsSubtitle: 'Twenty tested browser tools built for everyday tasks. No sign-up, no file uploads.',
  savedToolsTitle: 'Saved tools',
  recentToolsTitle: 'Recently used',
  tryLabel: 'Try:',
  noResultsTitle: 'No exact tool found yet',
  noResultsDesc: 'Try a simpler phrase like "compress photo", "percentage", or "merge PDF", or request this tool below.',
  clear: 'Clear',
  copyResult: 'Copy result',
  copied: 'Copied',
  reset: 'Reset',
  share: 'Share',
  save: 'Save',
  saved: 'Saved',
  relatedTools: 'Related tools',
  feedbackPrompt: 'Did this tool solve your problem?',
  feedbackYes: 'Yes, helpful',
  feedbackNo: 'Not quite',
  privacyLine: 'Runs privately inside your browser. Your inputs and files stay on your device.',
  howToUse: 'How to use',
  examples: 'Examples',
  limitations: 'Good to know & limits',
  comingSoon: 'Planned',
};

const HI: UiStrings = {
  ...EN,
  heroTitle: 'रोज़मर्रा की समस्याएं। आसान समाधान।',
  heroSubtitle: 'मुफ़्त, तेज़ और आसान ऑनलाइन टूल्स जो सीधे आपके ब्राउज़र में काम करते हैं।',
  searchPlaceholder: 'आज आप क्या करना चाहते हैं?',
  navAllTools: 'सभी टूल्स',
  navCategories: 'श्रेणियाँ',
  navGuides: 'गाइड',
  navSaved: 'सेव किए गए',
  installApp: 'ऐप इंस्टॉल करें',
  browseCategories: 'सभी 25 श्रेणियाँ देखें',
  readyToolsTitle: 'अभी उपयोग के लिए तैयार',
  readyToolsSubtitle: 'दैनिक कामों के लिए 20 विश्वसनीय टूल्स। कोई साइन-अप नहीं, कोई फ़ाइल अपलोड नहीं।',
  savedToolsTitle: 'सेव किए गए टूल्स',
  recentToolsTitle: 'हाल ही में उपयोग किए गए',
  tryLabel: 'उदाहरण:',
  copyResult: 'परिणाम कॉपी करें',
  copied: 'कॉपी हो गया',
  reset: 'रीसेट',
  share: 'शेयर',
  save: 'सेव करें',
  saved: 'सेव है',
  relatedTools: 'संबंधित टूल्स',
  feedbackPrompt: 'क्या इस टूल ने आपकी समस्या हल की?',
  feedbackYes: 'हाँ, उपयोगी',
  feedbackNo: 'नहीं',
  privacyLine: 'यह पूरी तरह आपके ब्राउज़र में चलता है। आपकी फ़ाइलें आपके डिवाइस पर ही रहती हैं।',
};

const ES: UiStrings = {
  ...EN,
  heroTitle: 'Problemas diarios. Soluciones simples.',
  heroSubtitle: 'Herramientas gratuitas, rápidas y fáciles de usar directamente en tu navegador.',
  searchPlaceholder: '¿Qué te gustaría hacer hoy?',
  navAllTools: 'Herramientas',
  navCategories: 'Categorías',
  navGuides: 'Guías',
  navSaved: 'Guardadas',
  installApp: 'Instalar app',
  browseCategories: 'Explorar las 26 categorías',
  readyToolsTitle: 'Listas para usar ahora mismo',
  readyToolsSubtitle: 'Veinte herramientas probadas para tareas diarias. Sin registro y sin subir archivos.',
  savedToolsTitle: 'Herramientas guardadas',
  recentToolsTitle: 'Usadas recientemente',
  tryLabel: 'Prueba:',
  copyResult: 'Copiar resultado',
  copied: 'Copiado',
  reset: 'Restablecer',
  share: 'Compartir',
  save: 'Guardar',
  saved: 'Guardada',
  relatedTools: 'Herramientas relacionadas',
  feedbackPrompt: '¿Esta herramienta resolvió tu problema?',
  feedbackYes: 'Sí, útil',
  feedbackNo: 'No del todo',
  privacyLine: 'Se ejecuta de forma privada en tu navegador. Tus archivos permanecen en tu dispositivo.',
};

const DICTIONARIES: Record<LanguageCode, UiStrings> = { en: EN, hi: HI, es: ES };

export function getUiStrings(lang: LanguageCode): UiStrings {
  return DICTIONARIES[lang] ?? EN;
}
