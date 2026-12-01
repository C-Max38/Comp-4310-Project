// Colours chosen for WCAG 2.1 AA contrast (≥ 4.5:1 for text on the background
// it is used on) – NFR5. Verified by scripts/contrast-check.mjs.
// Look: warm "paper" surfaces, deep pine ink, a serif display face for
// headings/numbers and Atkinson Hyperlegible (Braille Institute) for reading.

export const colors = {
  bg: '#F4F0E8',
  card: '#FFFDF8',
  sunken: '#EDE7DC',
  text: '#1C1A17',
  textMuted: '#5E574D',
  border: '#E2DACB',
  primary: '#1F4F4A',
  primaryText: '#FFFFFF',
  primarySoft: '#E0EBE6',
  taken: '#2E6B34',
  takenSoft: '#E3EFDD',
  skipped: '#6E4C00',
  skippedSoft: '#F7ECCD',
  missed: '#A3322A',
  missedSoft: '#F8E2DC',
  due: '#1F4F4A',
  dueSoft: '#E0EBE6',
  upcoming: '#5E574D',
  upcomingSoft: '#EAE4D9',
  warning: '#8A3B00',
  warningSoft: '#FBEAD7',
  /** Decorative only (never text): highlights, the progress ring. */
  accent: '#E3A63B',
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const radius = { sm: 6, md: 10, lg: 14, pill: 999 };
export const font = { small: 14, body: 16, large: 18, title: 22, hero: 32 };

/** Font families (loaded in app/_layout.tsx). Weight is chosen by family, not fontWeight. */
export const family = {
  body: 'AtkinsonHyperlegibleNext_400Regular',
  bodySemi: 'AtkinsonHyperlegibleNext_600SemiBold',
  bodyBold: 'AtkinsonHyperlegibleNext_700Bold',
  display: 'Fraunces_600SemiBold',
};

/** Minimum touch target (Apple HIG 44pt / Material 48dp). */
export const TOUCH = 48;

export const statusStyle = {
  taken: { fg: colors.taken, bg: colors.takenSoft, label: 'Taken' },
  skipped: { fg: colors.skipped, bg: colors.skippedSoft, label: 'Skipped' },
  missed: { fg: colors.missed, bg: colors.missedSoft, label: 'Missed' },
  due: { fg: colors.due, bg: colors.dueSoft, label: 'Due now' },
  upcoming: { fg: colors.upcoming, bg: colors.upcomingSoft, label: 'Upcoming' },
} as const;

// Each medication gets a stable colour so people can match it to the pill
// bottle at a glance. Decorative: always shown next to the name, never alone.
export const MED_COLORS = ['#3F7FA8', '#D9704F', '#6FA287', '#E0A93C', '#8E6BC9', '#B9534A', '#4F6D7A', '#C98AA4'];
export function medColor(med: { id: string; color?: string | null }): string {
  if (med.color) return med.color;
  let h = 0;
  for (let i = 0; i < med.id.length; i++) h = (h * 31 + med.id.charCodeAt(i)) | 0;
  return MED_COLORS[Math.abs(h) % MED_COLORS.length];
}
