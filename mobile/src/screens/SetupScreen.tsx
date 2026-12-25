import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { type Answers, messageOf, type Preferences, saveSetup, type Setup } from '../api';
import { Button, Check, Choice, ErrorText, Field, styles } from '../ui';

const SCALE = [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']] as const;
const YES_NO = [[true, 'Yes'], [false, 'No']] as const;
const BEDTIMES = [
  [21, '21:00'], [22, '22:00'], [23, '23:00'], [24, '00:00'], [25, '01:00'], [26, '02:00'], [27, '03:00'],
] as const;
const WAKE_TIMES = [
  [5, '05:00'], [6, '06:00'], [7, '07:00'], [8, '08:00'], [9, '09:00'], [10, '10:00'], [11, '11:00'],
] as const;

/** FR-13, FR-03, FR-04 and FR-05 on one page. Used for the first visit and for later changes. */
export function SetupScreen({ token, saved, onSaved, onCancel }: {
  token: string; saved: Setup; onSaved: () => void; onCancel?: () => void;
}) {
  const [consent, setConsent] = useState(saved.profile !== null);
  const [name, setName] = useState(saved.profile?.displayName ?? '');
  const [university, setUniversity] = useState(saved.profile?.university ?? '');
  const [answers, setAnswers] = useState<Partial<Answers>>(saved.answers ?? {});
  const [city, setCity] = useState(saved.preferences?.city ?? '');
  const [budgetMin, setBudgetMin] = useState(String(saved.preferences?.budgetMin ?? ''));
  const [budgetMax, setBudgetMax] = useState(String(saved.preferences?.budgetMax ?? ''));
  const [acceptsSmoker, setAcceptsSmoker] = useState(saved.preferences?.acceptsSmoker);
  const [mandatory, setMandatory] = useState({
    cityMandatory: saved.preferences?.cityMandatory ?? false,
    budgetMandatory: saved.preferences?.budgetMandatory ?? false,
    smokingMandatory: saved.preferences?.smokingMandatory ?? false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const answer = <K extends keyof Answers>(key: K) => ({
    value: answers[key],
    onChange: (value: Answers[K]) => setAnswers((old) => ({ ...old, [key]: value })),
  });
  const must = (key: keyof typeof mandatory) => ({
    value: mandatory[key],
    onChange: (value: boolean) => setMandatory((old) => ({ ...old, [key]: value })),
  });

  /** The first thing that is still missing, or null. The server checks everything again. */
  function problem(): string | null {
    if (!consent) return 'Agree to the use of your answers first.';
    if (!name.trim() || !university.trim() || !city.trim()) return 'Fill in your name, university and city.';
    const asked = ['bedtime', 'wake', 'cleanliness', 'noise', 'quietStudy', 'guests', 'smokes', 'chores',
      'conflict'] as const;
    if (asked.some((key) => answers[key] === undefined) || acceptsSmoker === undefined) {
      return 'Answer every question.';
    }
    if (!/^\d+$/.test(budgetMin) || !/^\d+$/.test(budgetMax)) return 'Write the budget in whole tenge.';
    if (Number(budgetMin) > Number(budgetMax)) return 'The minimum budget is above the maximum.';
    return null;
  }

  async function save() {
    const missing = problem();
    setError(missing ?? '');
    if (missing) return;
    const preferences: Preferences = {
      city, budgetMin: Number(budgetMin), budgetMax: Number(budgetMax), acceptsSmoker: acceptsSmoker!, ...mandatory,
    };
    setBusy(true);
    try {
      await saveSetup(token, { displayName: name, university }, answers as Answers, preferences);
      onSaved();
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>About you</Text>
      {saved.profile === null && (
        <View style={styles.card}>
          <Text style={styles.body}>
            RoommateMatch stores your answers to compare you with other students. They see your name, university,
            city and the answers that explain a match. They never see your email.
          </Text>
          <Text style={styles.hint}>Test version. Use invented data, not your own.</Text>
          <Check label="I agree to this use of my answers" value={consent} onChange={setConsent} />
        </View>
      )}
      <Field label="Name shown to others" value={name} onChangeText={setName} maxLength={60} />
      <Field label="University" value={university} onChangeText={setUniversity} maxLength={120} />

      <Text style={styles.section}>Habits</Text>
      <Choice label="Usual bedtime" options={BEDTIMES} {...answer('bedtime')} />
      <Choice label="Usual wake-up time" options={WAKE_TIMES} {...answer('wake')} />
      <Choice label="Cleanliness" hint="1: mess is fine, 5: always tidy" options={SCALE} {...answer('cleanliness')} />
      <Choice label="Noise tolerance" hint="1: I need silence, 5: noise is fine" options={SCALE} {...answer('noise')} />
      <Choice label="Quiet for study" hint="1: not important, 5: very important" options={SCALE}
        {...answer('quietStudy')} />
      <Choice label="Guests" hint="1: never, 5: any time" options={SCALE} {...answer('guests')} />
      <Choice label="Do you smoke?" options={YES_NO} {...answer('smokes')} />
      <Choice label="Chores" {...answer('chores')}
        options={[['rota', 'By a rota'], ['split', 'Split by task'], ['each_own', 'Each their own']]} />
      <Choice label="Disagreements" {...answer('conflict')}
        options={[['talk', 'Talk in person'], ['message', 'Write a message'], ['mediator', 'Ask a third person']]} />

      <Text style={styles.section}>Housing</Text>
      <Text style={styles.hint}>A mandatory condition removes candidates who do not meet it.</Text>
      <Field label="City" value={city} onChangeText={setCity} maxLength={60} />
      <Check label="City is mandatory" {...must('cityMandatory')} />
      <Field label="Minimum budget, KZT per month" value={budgetMin} onChangeText={setBudgetMin}
        keyboardType="number-pad" />
      <Field label="Maximum budget, KZT per month" value={budgetMax} onChangeText={setBudgetMax}
        keyboardType="number-pad" />
      <Check label="Budget is mandatory" {...must('budgetMandatory')} />
      <Choice label="Can you live with a smoker?" options={YES_NO} value={acceptsSmoker} onChange={setAcceptsSmoker} />
      <Check label="Smoking preference is mandatory" {...must('smokingMandatory')} />

      <ErrorText>{error}</ErrorText>
      <Button title="Save and see matches" busy={busy} onPress={save} />
      {onCancel && <Button title="Cancel" secondary disabled={busy} onPress={onCancel} />}
    </ScrollView>
  );
}
