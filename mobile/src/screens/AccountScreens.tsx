import { useState } from 'react';
import { Text, View } from 'react-native';
import { giveConsent, messageOf, register, signIn } from '../api';
import { HouseDrawing } from '../illustrations';
import { Button, Check, ErrorText, Field, Note, Screen, styles, Title } from '../ui';

const MIN_PASSWORD = 8;

export function WelcomeScreen({ onRegister, onSignIn }: { onRegister: () => void; onSignIn: () => void }) {
  return (
    <Screen footer={<>
      <Button title="Найти соседа" onPress={onRegister} />
      <Button title="Уже есть аккаунт? Войти" kind="plain" onPress={onSignIn} />
    </>}>
      <HouseDrawing />
      <Text accessibilityRole="header" style={styles.hero}>Твой человек.{'\n'}Ваш общий дом.</Text>
      <Text style={styles.body}>Найди соседа среди студентов, с которым совпадают привычки, ритм и планы.</Text>
      <Note title="Совпадайте по жизни">Короткая анкета → понятные рекомендации</Note>
    </Screen>
  );
}

/** FR-13: what the student agrees to. Changing the meaning needs a new version of the text on the server. */
export function Consent({ value, onChange }: { value: boolean; onChange: (value: boolean) => void }) {
  return (
    <View style={styles.note}>
      <Check label="Согласие на обработку данных" value={value} onChange={onChange} />
      <Text style={styles.hint}>
        Мы храним твои ответы, чтобы сравнить тебя с другими студентами. Они увидят имя, университет, город и ответы,
        которые объясняют совпадение. Почту они не увидят. Это тестовая версия: указывай вымышленные данные.
      </Text>
    </View>
  );
}

function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(problem: string | false, action: () => Promise<void>) {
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
  return { busy, error, submit };
}

const credentialsProblem = (email: string, password: string) =>
  (!email.includes('@') && 'Укажи почту.')
  || (password.length < MIN_PASSWORD && `В пароле должно быть не менее ${MIN_PASSWORD} символов.`);

/** FR-01. A new account is signed in at once. */
export function RegisterScreen({ onSignedIn, onSignIn, onBack }: {
  onSignedIn: (token: string, name: string) => Promise<void>; onSignIn: () => void; onBack: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [consent, setConsent] = useState(false);
  const { busy, error, submit } = useSubmit();

  const create = () => submit(
    (!name.trim() && 'Укажи имя.') || credentialsProblem(email, password)
      || (!consent && 'Без согласия на обработку данных аккаунт не создать.'),
    async () => {
      await register(email, password);
      const token = await signIn(email, password);
      await giveConsent(token);
      await onSignedIn(token, name.trim());
    },
  );

  return (
    <Screen onBack={onBack} footer={<>
      <ErrorText>{error}</ErrorText>
      <Button title="Создать аккаунт" busy={busy} onPress={create} />
      <Button title="Есть аккаунт? Войти" kind="plain" disabled={busy} onPress={onSignIn} />
    </>}>
      <Title hint="Создай аккаунт и найди свой студенческий дом.">Начнём знакомство</Title>
      <Field label="Имя" value={name} onChangeText={setName} maxLength={60} autoComplete="name" />
      <Field label="Университетская почта" value={email} onChangeText={setEmail} autoCapitalize="none"
        autoComplete="email" keyboardType="email-address" />
      <Field label="Пароль" hint={`Не менее ${MIN_PASSWORD} символов`} value={password} onChangeText={setPassword}
        secureTextEntry autoCapitalize="none" autoComplete="new-password" maxLength={72} />
      <Consent value={consent} onChange={setConsent} />
    </Screen>
  );
}

/** FR-02. */
export function SignInScreen({ onSignedIn, onRegister, onBack }: {
  onSignedIn: (token: string) => Promise<void>; onRegister: () => void; onBack: () => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { busy, error, submit } = useSubmit();

  return (
    <Screen onBack={onBack} footer={<>
      <ErrorText>{error}</ErrorText>
      <Button title="Войти" busy={busy}
        onPress={() => submit(credentialsProblem(email, password),
          async () => onSignedIn(await signIn(email, password)))} />
      <Button title="Нет аккаунта? Создать" kind="plain" disabled={busy} onPress={onRegister} />
    </>}>
      <Title hint="Продолжим искать того, с кем легко жить.">С возвращением!</Title>
      <Field label="Университетская почта" value={email} onChangeText={setEmail} autoCapitalize="none"
        autoComplete="email" keyboardType="email-address" />
      <Field label="Пароль" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none"
        autoComplete="current-password" />
      <Note title="Всё сохранено">После входа откроются рекомендации или шаг анкеты, который ещё не заполнен.</Note>
    </Screen>
  );
}
