import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { isComplete, readSetup, type Setup, signOut } from './src/api';
import { MatchesScreen } from './src/screens/MatchesScreen';
import { SetupScreen } from './src/screens/SetupScreen';
import { SignInScreen } from './src/screens/SignInScreen';
import { colors } from './src/ui';

/** The token stays in memory, so closing the app signs the student out. */
interface Session {
  token: string;
  setup: Setup;
  editing: boolean;
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);

  async function open(token: string) {
    const setup = await readSetup(token);
    setSession({ token, setup, editing: !isComplete(setup) });
  }

  function screen() {
    if (!session) return <SignInScreen onSignedIn={open} />;
    const { token, setup, editing } = session;
    if (editing) {
      return (
        <SetupScreen
          token={token}
          saved={setup}
          onSaved={() => setSession({ ...session, editing: false })}
          onCancel={isComplete(setup) ? () => setSession({ ...session, editing: false }) : undefined}
        />
      );
    }
    return (
      <MatchesScreen
        token={token}
        onEdit={() => {
          // Reads the saved values again, so the form never shows old ones.
          readSetup(token).then((saved) => setSession({ token, setup: saved, editing: true }), () => setSession(null));
        }}
        onSignOut={() => {
          signOut(token).catch(() => { /* the session also expires on the server */ });
          setSession(null);
        }}
      />
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <StatusBar style="dark" />
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {screen()}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
