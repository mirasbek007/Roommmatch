/** Small building blocks shared by the screens. */
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';

export const colors = {
  primary: '#1F5FBF', text: '#1B2430', muted: '#566273', line: '#CBD3DE',
  surface: '#FFFFFF', background: '#F3F6FA', error: '#B3261E',
};

export function Button({ title, onPress, busy = false, disabled = false, secondary = false }: {
  title: string; onPress: () => void; busy?: boolean; disabled?: boolean; secondary?: boolean;
}) {
  const inactive = busy || disabled;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy }}
      disabled={inactive}
      onPress={onPress}
      style={[styles.button, secondary && styles.secondary, inactive && styles.inactive]}
    >
      {busy
        ? <ActivityIndicator color={secondary ? colors.primary : colors.surface} />
        : <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{title}</Text>}
    </Pressable>
  );
}

export function Field({ label, ...input }: { label: string } & TextInputProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor={colors.muted} style={styles.input} {...input} />
    </View>
  );
}

/** One question with a few fixed answers. Nothing is selected until the student chooses. */
export function Choice<T extends string | number | boolean>({ label, hint, options, value, onChange }: {
  label: string; hint?: string; options: readonly (readonly [T, string])[];
  value: T | undefined; onChange: (value: T) => void;
}) {
  return (
    <View style={styles.field} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text style={styles.label}>{label}</Text>
      {hint && <Text style={styles.hint}>{hint}</Text>}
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
              style={[styles.option, selected && styles.selected]}
            >
              <Text style={[styles.optionText, selected && styles.selectedText]}>{title}</Text>
            </Pressable>
          );
        })}
      </View>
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
      <View style={[styles.box, value && styles.selected]}>
        {value && <Text style={styles.selectedText}>✓</Text>}
      </View>
      <Text style={styles.checkText}>{label}</Text>
    </Pressable>
  );
}

export const ErrorText = ({ children }: { children: ReactNode }) =>
  children ? <Text accessibilityRole="alert" style={styles.error}>{children}</Text> : null;

export const styles = StyleSheet.create({
  page: { padding: 20, gap: 16, width: '100%', maxWidth: 560, alignSelf: 'center' },
  title: { fontSize: 26, fontWeight: '700', color: colors.text },
  section: { fontSize: 18, fontWeight: '700', color: colors.text, marginTop: 8 },
  body: { fontSize: 15, lineHeight: 22, color: colors.text },
  hint: { fontSize: 13, lineHeight: 18, color: colors.muted },
  error: { fontSize: 15, lineHeight: 22, color: colors.error },
  card: {
    backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1, borderRadius: 12,
    padding: 16, gap: 8,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  field: { gap: 6 },
  label: { fontSize: 15, fontWeight: '600', color: colors.text },
  input: {
    minHeight: 48, borderWidth: 1, borderColor: colors.line, borderRadius: 10, paddingHorizontal: 12,
    fontSize: 16, color: colors.text, backgroundColor: colors.surface,
  },
  button: {
    minHeight: 48, borderRadius: 10, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  buttonText: { color: colors.surface, fontSize: 16, fontWeight: '600' },
  secondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.primary },
  secondaryText: { color: colors.primary },
  inactive: { opacity: 0.5 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    minHeight: 44, minWidth: 44, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1,
    borderColor: colors.line, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center',
  },
  optionText: { fontSize: 15, color: colors.text },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  selectedText: { color: colors.surface, fontWeight: '600' },
  check: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  box: {
    width: 26, height: 26, borderRadius: 6, borderWidth: 1, borderColor: colors.muted,
    alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface,
  },
  checkText: { flex: 1, fontSize: 15, lineHeight: 21, color: colors.text },
});
