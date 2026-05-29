export const DAILY_QUOTES = [
  {
    ar: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    en: 'Indeed, with hardship comes ease.',
  },
  {
    ar: 'وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ',
    en: 'Seek help through patience and prayer.',
  },
  {
    ar: 'فَاذْكُرُونِي أَذْكُرْكُمْ',
    en: 'Remember Me; I will remember you.',
  },
  {
    ar: 'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
    en: 'Indeed Allah is with the patient.',
  },
  {
    ar: 'وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ',
    en: 'My success is only by Allah.',
  },
  {
    ar: 'فَفِرُّوا إِلَى اللَّهِ',
    en: 'So flee to Allah.',
  },
  {
    ar: 'وَالْآخِرَةُ خَيْرٌ وَأَبْقَى',
    en: 'And the Hereafter is better and more lasting.',
  },
  {
    ar: 'وَقُل رَّبِّ زِدْنِي عِلْمًا',
    en: 'And say: My Lord, increase me in knowledge.',
  },
  {
    ar: 'إِنَّ اللَّهَ يُحِبُّ التَّوَّابِينَ',
    en: 'Indeed Allah loves those who repent.',
  },
  {
    ar: 'وَلَا تَيْأَسُوا مِن رَّوْحِ اللَّهِ',
    en: 'Do not despair of the mercy of Allah.',
  },
]

export function quoteForDate(isoDateString) {
  const s = String(isoDateString || '')
  let hash = 0
  for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) >>> 0
  return DAILY_QUOTES[hash % DAILY_QUOTES.length]
}

