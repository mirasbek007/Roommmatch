/** The four steps of the first visit. Later each of them is opened alone to change the answers (FR-12). */
import { useState } from 'react';
import { Text, View } from 'react-native';
import { type Answers, messageOf, type Preferences, type Profile } from '../api';
import { Initials } from '../illustrations';
import { cityName, storedCity } from '../russian';
import { Button, Check, Choice, ErrorText, Field, Note, Progress, Screen, styles, Title } from '../ui';
import { Consent } from './AccountScreens';

const SCALE = [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']] as const;
const BEDTIMES = [
  [21, '21:00'], [22, '22:00'], [23, '23:00'], [24, '00:00'], [25, '01:00'], [26, '02:00'], [27, '03:00'],
] as const;
const WAKE_TIMES = [
  [5, '05:00'], [6, '06:00'], [7, '07:00'], [8, '08:00'], [9, '09:00'], [10, '10:00'], [11, '11:00'],
] as const;

interface StepProps {
  /** True for the first visit: shows the progress and leads to the next step. */
  first: boolean;
  onBack: () => void;
}

/** Checks the form, saves it and shows what went wrong. The server checks everything again. */
function useSave() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function save(problem: string | false, action: () => Promise<void> | void) {
    setError(problem || '');
    if (problem) return;
    setBusy(true);
    try {
      await action();
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  }
  return { busy, error, save };
}

/** FR-03. */
export function AboutStep({ first, onBack, saved, name: registeredName, needsConsent, onSave }: StepProps & {
  saved: Profile | null; name: string; needsConsent: boolean; onSave: (profile: Profile) => Promise<void>;
}) {
  const [name, setName] = useState(saved?.displayName ?? registeredName);
  const [university, setUniversity] = useState(saved?.university ?? '');
  const [consent, setConsent] = useState(!needsConsent);
  const { busy, error, save } = useSave();
  return (
    <Screen onBack={onBack} footer={<>
      <ErrorText>{error}</ErrorText>
      <Button title={first ? 'Далее · мой ритм жизни' : 'Сохранить'} busy={busy}
        onPress={() => save(
          (!consent && 'Сначала нужно согласие на обработку данных.')
            || ((!name.trim() || !university.trim()) && 'Укажи имя и университет.'),
          () => onSave({ displayName: name.trim(), university: university.trim() }),
        )} />
    </>}>
      {first && <Progress step={1} name="О тебе" />}
      <Title hint="Так соседям будет проще познакомиться.">Расскажи о себе</Title>
      <View style={[styles.pair, { alignItems: 'center' }]}>
        <Initials name={name} />
        <Text style={[styles.label, styles.half]}>{name}</Text>
      </View>
      {needsConsent && <Consent value={consent} onChange={setConsent} />}
      <Field label="Имя, которое увидят другие" value={name} onChangeText={setName} maxLength={60} />
      <Field label="Университет" value={university} onChangeText={setUniversity} maxLength={120} />
    </Screen>
  );
}

type AnswerProps = StepProps & {
  answers: Partial<Answers>; onChange: (change: Partial<Answers>) => void; onNext: () => Promise<void> | void;
};

/** The value and the handler of one question. */
const question = <K extends keyof Answers>({ answers, onChange }: AnswerProps, key: K) => ({
  value: answers[key],
  onChange: (value: Answers[K]) => onChange({ [key]: value }),
});

const unanswered = (answers: Partial<Answers>, keys: (keyof Answers)[]) =>
  keys.some((key) => answers[key] === undefined) && 'Ответь на все вопросы.';

/** FR-04, first half. */
export function DayStep(props: AnswerProps) {
  const { busy, error, save } = useSave();
  return (
    <Screen onBack={props.onBack} footer={<>
      <ErrorText>{error}</ErrorText>
      <Button title="Далее · совместный быт" busy={busy} onPress={() => save(
        unanswered(props.answers, ['bedtime', 'wake', 'quietStudy', 'noise', 'cleanliness']), props.onNext)} />
    </>}>
      {props.first && <Progress step={2} name="Ритм жизни" />}
      <Title hint="Выбери то, что чаще похоже на тебя.">{'Как проходит\nтвой день?'}</Title>
      <Choice label="Когда ты обычно ложишься?" options={BEDTIMES} {...question(props, 'bedtime')} />
      <Choice label="Когда встаёшь?" options={WAKE_TIMES} {...question(props, 'wake')} />
      <Choice label="Насколько важна тишина для учёбы?" options={SCALE} ends={['не важна', 'очень важна']}
        {...question(props, 'quietStudy')} />
      <Choice label="Как относишься к шуму?" options={SCALE} ends={['нужна тишина', 'не мешает']}
        {...question(props, 'noise')} />
      <Choice label="Твой порядок в комнате" options={SCALE} ends={['беспорядок — ок', 'всегда чисто']}
        {...question(props, 'cleanliness')} />
      <Note title="Разные привычки — это нормально">Честные ответы помогут обсудить быт заранее.</Note>
    </Screen>
  );
}

/** FR-04, second half. */
export function HomeStep(props: AnswerProps) {
  const { busy, error, save } = useSave();
  return (
    <Screen onBack={props.onBack} footer={<>
      <ErrorText>{error}</ErrorText>
      <Button title={props.first ? 'Далее · жильё' : 'Сохранить'} busy={busy} onPress={() => save(
        unanswered(props.answers, ['guests', 'smokes', 'chores', 'conflict']), props.onNext)} />
    </>}>
      {props.first && <Progress step={3} name="Совместный быт" />}
      <Title hint="Договориться проще, когда ожидания ясны.">{'Что делает\nдом комфортным?'}</Title>
      <Choice label="Гости в квартире" options={SCALE} ends={['никогда', 'в любое время']}
        {...question(props, 'guests')} />
      <Choice label="Ты куришь?" options={[[false, 'Не курю'], [true, 'Курю']]} {...question(props, 'smokes')} />
      <Choice label="Домашние дела" {...question(props, 'chores')}
        options={[['rota', 'По графику'], ['split', 'По задачам'], ['each_own', 'Каждый за себя']]} />
      <Choice label="Если возник спор" {...question(props, 'conflict')}
        options={[['talk', 'Поговорить'], ['message', 'Написать'], ['mediator', 'Позвать третьего']]} />
      <Note title="Твои границы важны">Ответы можно изменить в профиле.</Note>
    </Screen>
  );
}

const digits = (text: string) => text.replace(/\D/g, '');
const spaced = (text: string) => digits(text).replace(/\B(?=(\d{3})+$)/g, ' ');

/** FR-05. The same form is the filter of the matches (FR-11), because the server applies these conditions. */
export function HousingStep({ first, filter, onBack, saved, onSave }: StepProps & {
  filter: boolean; saved: Preferences | null; onSave: (preferences: Preferences) => Promise<void>;
}) {
  const [city, setCity] = useState(cityName(saved?.city ?? ''));
  const [budgetMin, setBudgetMin] = useState(spaced(String(saved?.budgetMin ?? '')));
  const [budgetMax, setBudgetMax] = useState(spaced(String(saved?.budgetMax ?? '')));
  const [acceptsSmoker, setAcceptsSmoker] = useState(saved?.acceptsSmoker);
  const [cityMandatory, setCityMandatory] = useState(saved?.cityMandatory ?? false);
  const [budgetMandatory, setBudgetMandatory] = useState(saved?.budgetMandatory ?? false);
  const [smokingMandatory, setSmokingMandatory] = useState(saved?.smokingMandatory ?? false);
  const { busy, error, save } = useSave();
  const min = Number(digits(budgetMin));
  const max = Number(digits(budgetMax));

  return (
    <Screen onBack={onBack} footer={<>
      <ErrorText>{error}</ErrorText>
      <Button title={first || filter ? 'Показать рекомендации' : 'Сохранить'} busy={busy} onPress={() => save(
        (!city.trim() && 'Укажи город.')
          || ((!budgetMin || !max) && 'Укажи бюджет от и до.')
          || (min > max && 'Минимальный бюджет больше максимального.')
          || (acceptsSmoker === undefined && 'Ответь на вопрос о курении дома.'),
        () => onSave({
          city: storedCity(city), budgetMin: min, budgetMax: max, acceptsSmoker: acceptsSmoker!,
          cityMandatory, budgetMandatory, smokingMandatory,
        }),
      )} />
    </>}>
      {first && <Progress step={4} name="Твоё пространство" />}
      <Title hint={filter ? 'Обязательное условие убирает из подборки тех, кто не подходит.'
        : 'Подберём соседей с похожими планами.'}>
        {filter ? 'Фильтры' : 'Где будем жить?'}
      </Title>
      <Field label="Город" value={city} onChangeText={setCity} maxLength={60} />
      <Check label="Только этот город" value={cityMandatory} onChange={setCityMandatory} />
      <View style={styles.pair}>
        <View style={styles.half}>
          <Field label="Бюджет в месяц от, ₸" value={budgetMin} onChangeText={(text) => setBudgetMin(spaced(text))}
            keyboardType="number-pad" maxLength={10} />
        </View>
        <View style={styles.half}>
          <Field label="до, ₸" value={budgetMax} onChangeText={(text) => setBudgetMax(spaced(text))}
            keyboardType="number-pad" maxLength={10} />
        </View>
      </View>
      <Check label="Только с подходящим бюджетом" value={budgetMandatory} onChange={setBudgetMandatory} />
      <Choice label="Курение дома" options={[[false, 'Без курения'], [true, 'Допускаю']]}
        value={acceptsSmoker} onChange={setAcceptsSmoker} />
      <Check label="Условие о курении обязательно" value={smokingMandatory} onChange={setSmokingMandatory} />
      {first && <Note title="Всё готово для знакомства">Покажем подборку на основе анкеты.</Note>}
    </Screen>
  );
}
