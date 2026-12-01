// Small, consistent component set (NFR1/NFR5: consistency, labels, large touch targets).
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text as RNText, TextInput, View, type TextInputProps, type TextProps, type TextStyle, type ViewStyle, type StyleProp } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, family, font, medColor, radius, space, statusStyle, TOUCH } from '../theme';
import { ArrowBendUpRightIcon, CheckIcon, ClockIcon, WarningCircleIcon, BellRingingIcon, InfoIcon, WarningIcon } from './icons';
import type { DoseStatus } from '../core/types';

/**
 * Text with the app's typefaces. Custom fonts ignore `fontWeight`, so the
 * weight in the style picks the matching font file instead.
 */
export function Text({ style, ...props }: TextProps) {
  const flat = (StyleSheet.flatten(style) ?? {}) as TextStyle;
  let fontFamily = flat.fontFamily;
  if (!fontFamily) {
    const w = Number(flat.fontWeight === 'bold' ? 700 : flat.fontWeight ?? 400);
    fontFamily = w >= 700 ? family.bodyBold : w >= 500 ? family.bodySemi : family.body;
  }
  return <RNText {...props} style={[{ color: colors.text }, style, { fontFamily, fontWeight: undefined }]} />;
}

/** `tab` screens have no navigation header, so they pad for the status bar themselves. */
export function Screen({ children, scroll = true, contentStyle, tab }: { children: React.ReactNode; scroll?: boolean; contentStyle?: StyleProp<ViewStyle>; tab?: boolean }) {
  const insets = useSafeAreaInsets();
  const top = tab ? { paddingTop: insets.top + space.lg } : null;
  if (!scroll) return <View style={[styles.screen, styles.screenPad, top, contentStyle]}>{children}</View>;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.screenPad, top, { paddingBottom: 48 }, contentStyle]} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export function Card({ children, style, onPress, accessibilityLabel }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; accessibilityLabel?: string }) {
  if (onPress)
    return (
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel} style={({ pressed }) => [styles.card, pressed && { backgroundColor: colors.sunken }, style]}>
        {children}
      </Pressable>
    );
  return <View style={[styles.card, style]}>{children}</View>;
}

export function H1({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.h1, style]} accessibilityRole="header">{children}</Text>;
}
export function H2({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.h2, style]} accessibilityRole="header">{children}</Text>;
}
/** Heading for a grouped section (iOS grouped list / Material list header): sits above its card. */
export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <Text style={styles.section} accessibilityRole="header">{children}</Text>;
}
/** Tabular figures so times and percentages line up in columns. */
export const num: TextStyle = { fontVariant: ['tabular-nums'] };
export function P({ children, muted, small, style, selectable }: { children: React.ReactNode; muted?: boolean; small?: boolean; style?: StyleProp<TextStyle>; selectable?: boolean }) {
  return <Text selectable={selectable} style={[styles.p, muted && { color: colors.textMuted }, small && { fontSize: font.small, lineHeight: 20 }, style]}>{children}</Text>;
}

type BtnKind = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
type IconC = React.ComponentType<{ size?: number; color?: string; weight?: any }>;
export function Button({ title, onPress, kind = 'primary', disabled, loading, small, accessibilityLabel, style, icon: Icon }: { title: string; onPress: () => void; kind?: BtnKind; disabled?: boolean; loading?: boolean; small?: boolean; accessibilityLabel?: string; style?: StyleProp<ViewStyle>; icon?: IconC }) {
  const palette: Record<BtnKind, { bg: string; fg: string; border: string }> = {
    primary: { bg: colors.primary, fg: colors.primaryText, border: colors.primary },
    secondary: { bg: colors.card, fg: colors.primary, border: colors.border },
    ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
    danger: { bg: colors.card, fg: colors.missed, border: colors.missed },
    success: { bg: colors.taken, fg: '#fff', border: colors.taken },
  };
  const p = palette[kind];
  return (
    <Pressable
      onPress={onPress}
      hitSlop={small ? 4 : undefined}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      style={({ pressed }) => [
        styles.btn,
        small && styles.btnSmall,
        { backgroundColor: p.bg, borderColor: p.border, opacity: disabled ? 0.45 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={p.fg} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {Icon ? <Icon size={small ? 16 : 20} color={p.fg} weight="bold" /> : null}
          <Text style={[styles.btnText, small && { fontSize: font.small }, { color: p.fg }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, color = colors.primary, soft = colors.primarySoft, accessibilityLabel, icon: Icon }: { label: string; selected?: boolean; onPress?: () => void; color?: string; soft?: string; accessibilityLabel?: string; icon?: IconC }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      disabled={!onPress}
      accessibilityRole={onPress ? 'checkbox' : 'text'}
      accessibilityState={onPress ? { checked: !!selected } : undefined}
      accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.chip, { borderColor: selected ? color : colors.border, backgroundColor: selected ? soft : colors.card }]}
    >
      {Icon ? <Icon size={14} color={selected ? color : colors.text} weight="bold" /> : selected ? <CheckIcon size={14} color={color} weight="bold" /> : null}
      <Text style={[styles.chipText, { color: selected ? color : colors.text }]}>{label}</Text>
    </Pressable>
  );
}

export function Row({ children, style, wrap, accessibilityLabel }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; wrap?: boolean; accessibilityLabel?: string }) {
  return (
    <View accessible={!!accessibilityLabel} accessibilityLabel={accessibilityLabel} style={[{ flexDirection: 'row', alignItems: 'center', gap: space.sm }, wrap && { flexWrap: 'wrap' }, style]}>
      {children}
    </View>
  );
}

const STATUS_ICON: Record<DoseStatus, IconC> = { taken: CheckIcon, skipped: ArrowBendUpRightIcon, missed: WarningCircleIcon, due: BellRingingIcon, upcoming: ClockIcon };
export function StatusBadge({ status }: { status: DoseStatus }) {
  const s = statusStyle[status];
  const Icon = STATUS_ICON[status];
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]} accessibilityLabel={`Status: ${s.label}`}>
      <Icon size={13} color={s.fg} weight="bold" />
      <Text style={[styles.badgeText, { color: s.fg }]}>{s.label}</Text>
    </View>
  );
}

/** The medication's colour as a little capsule – helps match the record to the bottle. */
export function MedDot({ med, size = 12, style }: { med: { id: string; color?: string | null }; size?: number; style?: StyleProp<ViewStyle> }) {
  return <View accessible={false} style={[{ width: size * 1.7, height: size, borderRadius: size / 2, backgroundColor: medColor(med) }, style]} />;
}


export function Field({ label, hint, error, ...props }: TextInputProps & { label: string; hint?: string; error?: string }) {
  return (
    <View style={{ marginBottom: space.md }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        {...props}
        style={[styles.input, props.multiline && { minHeight: 96, textAlignVertical: 'top', paddingTop: space.md }, error && { borderColor: colors.missed }, props.style]}
      />
      {hint && !error ? <Text style={styles.hint}>{hint}</Text> : null}
      {error ? <Text style={[styles.hint, { color: colors.missed }]}>{error}</Text> : null}
    </View>
  );
}

export function Segmented<T extends string | number>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.segment}>
      {options.map((o) => {
        const sel = o.value === value;
        return (
          <Pressable key={String(o.value)} onPress={() => onChange(o.value)} accessibilityRole="radio" accessibilityState={{ selected: sel }} accessibilityLabel={o.label} style={[styles.segItem, sel && styles.segItemOn]}>
            <Text style={[styles.segText, sel && { color: colors.primary }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ProgressBar({ value, color = colors.taken }: { value: number | null; color?: string }) {
  const pct = value === null ? 0 : Math.max(0, Math.min(100, value));
  return (
    <View style={styles.progressTrack} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}>
      <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: color }]} />
    </View>
  );
}

export function Empty({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
  return (
    <View style={styles.empty}>
      <Text style={[styles.h2, { textAlign: 'center', fontFamily: family.display, fontSize: font.title }]}>{title}</Text>
      {body ? <P muted style={{ textAlign: 'center', marginBottom: space.md }}>{body}</P> : null}
      {action}
    </View>
  );
}

export function Notice({ children, tone = 'info' }: { children: React.ReactNode; tone?: 'info' | 'warning' | 'danger' }) {
  const t = { info: [colors.primarySoft, colors.primary], warning: [colors.warningSoft, colors.warning], danger: [colors.missedSoft, colors.missed] }[tone];
  const Icon = tone === 'info' ? InfoIcon : tone === 'warning' ? WarningIcon : WarningCircleIcon;
  return (
    <View style={[styles.notice, { backgroundColor: t[0] }]}>
      <Icon size={20} color={t[1]} weight="fill" style={{ marginTop: 2 }} />
      <View style={{ flex: 1, gap: 2 }}>{typeof children === 'string' ? <Text style={[styles.p, { marginBottom: 0 }]}>{children}</Text> : children}</View>
    </View>
  );
}

export function Loading() {
  return (
    <View style={{ flex: 1, padding: space.xl, alignItems: 'center', backgroundColor: colors.bg }}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  screenPad: { padding: space.lg, gap: space.md, width: '100%', maxWidth: 640, alignSelf: 'center' },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, gap: space.sm },
  h1: { fontSize: font.hero, fontFamily: family.display, color: colors.text, letterSpacing: -0.5, lineHeight: 38 },
  h2: { fontSize: font.large, fontWeight: '700', color: colors.text, marginBottom: space.xs },
  section: { fontSize: font.large, fontWeight: '700', color: colors.text, marginTop: space.md, marginBottom: -space.xs },
  p: { fontSize: font.body, color: colors.text, lineHeight: 23 },
  btn: { minHeight: TOUCH, paddingHorizontal: space.lg, borderRadius: radius.md, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  btnSmall: { minHeight: 44, paddingHorizontal: space.md },
  btnText: { fontSize: font.body, fontWeight: '700' },
  chip: { minHeight: 44, paddingHorizontal: space.md, borderRadius: radius.pill, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', gap: 4 },
  chipText: { fontSize: font.small, fontWeight: '600' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: space.sm, paddingVertical: 3, borderRadius: radius.pill, alignSelf: 'flex-start' },
  badgeText: { fontSize: 13, fontWeight: '700' },
  label: { fontSize: font.small, fontWeight: '700', color: colors.text, marginBottom: 6 },
  hint: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  input: { minHeight: TOUCH, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: space.md, fontSize: font.body, fontFamily: family.body, color: colors.text, backgroundColor: colors.card },
  segment: { flexDirection: 'row', backgroundColor: colors.sunken, borderRadius: radius.md, padding: 3 },
  segItem: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm },
  segItemOn: { backgroundColor: colors.card, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  segText: { fontSize: font.small, fontWeight: '700', color: colors.textMuted },
  progressTrack: { height: 8, backgroundColor: colors.sunken, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4 },
  notice: { flexDirection: 'row', gap: space.md, padding: space.md, borderRadius: radius.md },
  empty: { alignItems: 'center', paddingVertical: space.xl, paddingHorizontal: space.lg, borderRadius: radius.lg, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.border, gap: space.xs },
});
