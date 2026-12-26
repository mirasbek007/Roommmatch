/** Small building blocks shared by the screens. The look follows the Figma prototype (RMM-9). */
import { type ReactNode, useEffect, useRef } from 'react';
import {
  ActivityIndicator, BackHandler, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, type TextInputProps,
  View,
} from 'react-native';

export const colors = {
  primary: '#7152C7', text: '#251F36', muted: '#6B6478', line: '#DFDBEA', soft: '#EDE8FC',
  surface: '#FFFFFF', background: '#F9F8FE', success: '#1F6B4F', error: '#B3261E',
};

/** Android needs one family name for each weight. App.tsx loads them. */
export const fonts = {
  regular: 'Manrope_400Regular', medium: 'Manrope_500Medium', semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
};

/** The frame of every screen: a header, the scrolling content and the buttons at the bottom. */
export function Screen({ onBack, action, footer, children }: {
  onBack?: () => void; action?: ReactNode; footer?: ReactNode; children: ReactNode;
}) {
  const back = useRef(onBack);
  back.current = onBack;
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    // Without a previous screen the system button closes the app as usual.
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      back.current?.();
      return Boolean(back.current);
    });
    return () => listener.remove();
  }, []);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        {onBack && (
          <Pressable accessibilityRole="button" accessibilityLabel="Назад" onPress={onBack} style={styles.back}>
            <View style={styles.chevron} />
          </Pressable>
        )}
        <Text style={styles.brand}>roommatematch</Text>
        {action}
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      {footer && <View style={styles.footer}>{footer}</View>}
    </View>
  );
}

export const Title = ({ children, hint }: { children: string; hint?: string }) => (
  <View style={styles.heading}>
    <Text accessibilityRole="header" style={styles.title}>{children}</Text>
    {hint && <Text style={styles.body}>{hint}</Text>}
  </View>
);

/** "Шаг 2 из 4" with four bars. */
export function Progress({ step, name }: { step: number; name: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.accent}>ШАГ {step} ИЗ 4  ·  {name}</Text>
      <View style={styles.bars}>
        {[1, 2, 3, 4].map((bar) => <View key={bar} style={[styles.bar, bar <= step && styles.barDone]} />)}
      </View>
    </View>
  );
}

export const Note = ({ title, children }: { title: string; children: ReactNode }) => (
  <View style={styles.note}>
    <Text style={styles.accent}>{title}</Text>
    <Text style={styles.hint}>{children}</Text>
  </View>
);

export function Button({ title, onPress, busy = false, disabled = false, kind = 'primary' }: {
  title: string; onPress: () => void; busy?: boolean; disabled?: boolean; kind?: 'primary' | 'soft' | 'plain';
}) {
  const inactive = busy || disabled;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy }}
      disabled={inactive}
      onPress={onPress}
      style={[styles.button, kind === 'soft' && styles.soft, kind === 'plain' && styles.plain,
        inactive && styles.inactive]}
    >
      {busy
        ? <ActivityIndicator color={kind === 'primary' ? colors.surface : colors.primary} />
        : <Text style={[styles.buttonText, kind !== 'primary' && styles.accentText]}>{title}</Text>}
    </Pressable>
  );
}

/** The two main sections of the app, shown at the bottom. */
export function Tabs({ current, onMatches, onMe }: {
  current: 'matches' | 'me'; onMatches: () => void; onMe: () => void;
}) {
  const tab = (title: string, selected: boolean, onPress: () => void) => (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected }} onPress={onPress}
      style={[styles.button, styles.half, selected ? styles.soft : styles.plain]}>
      <Text style={[styles.buttonText, styles.accentText]}>{title}</Text>
    </Pressable>
  );
  return (
    <View style={styles.pair} accessibilityRole="tablist">
      {tab('Подбор', current === 'matches', onMatches)}
      {tab('Профиль', current === 'me', onMe)}
    </View>
  );
}

export function Field({ label, hint, ...input }: { label: string; hint?: string } & TextInputProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.hint}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor={colors.muted} style={styles.input} {...input} />
      {hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

/** One question with a few fixed answers. Nothing is selected until the student chooses. */
export function Choice<T extends string | number | boolean>({ label, ends, options, value, onChange }: {
  label: string; ends?: readonly [string, string]; options: readonly (readonly [T, string])[];
  value: T | undefined; onChange: (value: T) => void;
}) {
  return (
    <View style={styles.field} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.options}>
        {options.map(([option, title]) => {
          const selected = option === value;
          return (
            <Pressable
              key={String(option)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={`${label}: ${title}`}
              onPress={() => onChange(option)}
              style={[styles.option, options.length > 5 && styles.quarter, selected && styles.selected]}
            >
              <Text style={[styles.optionText, selected && styles.accentText]}>{title}</Text>
            </Pressable>
          );
        })}
      </View>
      {ends && (
        <View style={styles.row}>
          <Text style={styles.hint}>1: {ends[0]}</Text>
          <Text style={styles.hint}>5: {ends[1]}</Text>
        </View>
      )}
    </View>
  );
}

export function Check({ label, value, onChange }: {
  label: string; value: boolean; onChange: (value: boolean) => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      onPress={() => onChange(!value)}
      style={styles.check}
    >
      <View style={[styles.box, value && styles.boxChecked]}>
        {value && <Text style={styles.tick}>✓</Text>}
      </View>
      <Text style={styles.checkText}>{label}</Text>
    </Pressable>
  );
}

export const ErrorText = ({ children }: { children: ReactNode }) =>
  children ? <Text accessibilityRole="alert" style={styles.error}>{children}</Text> : null;

export const styles = StyleSheet.create({
  screen: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center' },
  header: {
    minHeight: 52, paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', gap: 12,
  },
  back: { width: 44, height: 44, marginLeft: -12, alignItems: 'center', justifyContent: 'center' },
  chevron: {
    width: 10, height: 10, borderLeftWidth: 2, borderBottomWidth: 2, borderColor: colors.primary,
    transform: [{ rotate: '45deg' }],
  },
  brand: { fontFamily: fonts.medium, fontSize: 13, color: colors.primary },
  scroll: { flex: 1 },
  page: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 20, gap: 14 },
  footer: { paddingHorizontal: 24, paddingTop: 10, paddingBottom: 16, gap: 10 },

  heading: { gap: 8 },
  title: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 35, color: colors.text },
  hero: { fontFamily: fonts.bold, fontSize: 34, lineHeight: 41, color: colors.text },
  name: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, color: colors.text },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.muted },
  hint: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, color: colors.muted },
  accent: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 18, color: colors.primary },
  success: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 18, color: colors.success },
  error: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, color: colors.error },
  label: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 21, color: colors.text },
  score: { fontFamily: fonts.bold, fontSize: 34, lineHeight: 41, color: colors.primary },
  accentText: { color: colors.primary },

  bars: { flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.line },
  barDone: { backgroundColor: colors.primary },
  track: { height: 5, borderRadius: 3, backgroundColor: colors.line, overflow: 'hidden' },
  fill: { height: 5, borderRadius: 3, backgroundColor: colors.primary },

  note: { backgroundColor: colors.soft, borderRadius: 16, padding: 14, gap: 4 },
  card: { backgroundColor: colors.surface, borderRadius: 20, padding: 12, gap: 8 },
  person: {
    backgroundColor: colors.soft, borderRadius: 16, minHeight: 48, paddingHorizontal: 14, paddingVertical: 10,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12,
  },
  personName: { flex: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  pair: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },

  field: { gap: 8 },
  input: {
    minHeight: 52, borderWidth: 1, borderColor: colors.line, borderRadius: 16, paddingHorizontal: 16,
    fontFamily: fonts.regular, fontSize: 16, color: colors.text, backgroundColor: colors.surface,
    outlineColor: colors.primary,
  },
  button: {
    minHeight: 52, borderRadius: 16, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  buttonText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.surface, textAlign: 'center' },
  soft: { backgroundColor: colors.soft },
  plain: { backgroundColor: colors.surface, minHeight: 46 },
  inactive: { opacity: 0.5 },

  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    flexGrow: 1, flexBasis: 0, minHeight: 46, minWidth: 48, paddingHorizontal: 8, borderRadius: 16, borderWidth: 1,
    borderColor: colors.line, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center',
  },
  quarter: { flexGrow: 0, flexBasis: '23%' }, // four in a row
  optionText: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted, textAlign: 'center' },
  selected: { backgroundColor: colors.soft, borderColor: colors.primary },
  check: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 },
  box: {
    width: 24, height: 24, borderRadius: 8, borderWidth: 1, borderColor: colors.primary,
    backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center',
  },
  boxChecked: { backgroundColor: colors.primary },
  tick: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 18, color: colors.surface },
  checkText: { flex: 1, fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, color: colors.text },
});
