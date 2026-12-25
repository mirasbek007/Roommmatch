import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { messageOf, register, signIn } from '../api';
import { Button, ErrorText, Field, styles } from '../ui';

const MIN_PASSWORD = 8;

/** FR-01 and FR-02. A new account is signed in at once. */
export function SignInScreen({ onSignedIn }: { onSignedIn: (token: string) => Promise<void> }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<'signIn' | 'register' | null>(null);
  const [error, setError] = useState('');
  const ready = email.includes('@') && password.length >= MIN_PASSWORD;

  async function submit(action: 'signIn' | 'register') {
    setBusy(action);
    setError('');
    try {
      if (action === 'register') await register(email, password);
      await onSignedIn(await signIn(email, password));
    } catch (e) {
      setError(messageOf(e));
      setBusy(null);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>RoommateMatch</Text>
      <Text style={styles.body}>Compare your habits with other students before you decide to live together.</Text>
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email"
        keyboardType="email-address" />
      <Field label={`Password (at least ${MIN_PASSWORD} characters)`} value={password} onChangeText={setPassword}
        secureTextEntry autoCapitalize="none" autoComplete="password" />
      <ErrorText>{error}</ErrorText>
      <Button title="Sign in" busy={busy === 'signIn'} disabled={!ready || busy !== null}
        onPress={() => submit('signIn')} />
      <Button title="Create account" secondary busy={busy === 'register'} disabled={!ready || busy !== null}
        onPress={() => submit('register')} />
    </ScrollView>
  );
}
