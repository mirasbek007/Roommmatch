import { Manrope_400Regular } from '@expo-google-fonts/manrope/400Regular';
import { Manrope_500Medium } from '@expo-google-fonts/manrope/500Medium';
import { Manrope_600SemiBold } from '@expo-google-fonts/manrope/600SemiBold';
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  type Answers, type Candidate, giveConsent, isComplete, type Matches, messageOf, readMatches, readSetup, saveAnswers,
  savePreferences, saveProfile, type Setup, signOut,
} from './src/api';
import { RegisterScreen, SignInScreen, WelcomeScreen } from './src/screens/AccountScreens';
import { AboutStep, DayStep, HomeStep, HousingStep } from './src/screens/FormScreens';
import { CandidateScreen, CompatibilityScreen, MatchesScreen } from './src/screens/MatchScreens';
import { MyProfileScreen } from './src/screens/MyProfileScreen';
import { colors } from './src/ui';

/** Before the sign-in: the first three screens of the prototype. */
function Entrance({ onSignedIn }: { onSignedIn: (token: string, name?: string) => Promise<void> }) {
  const [page, setPage] = useState<'welcome' | 'register' | 'signIn'>('welcome');
  const welcome = () => setPage('welcome');
  if (page === 'register') {
    return <RegisterScreen onSignedIn={onSignedIn} onSignIn={() => setPage('signIn')} onBack={welcome} />;
  }
  if (page === 'signIn') {
    return <SignInScreen onSignedIn={onSignedIn} onRegister={() => setPage('register')} onBack={welcome} />;
  }
  return <WelcomeScreen onRegister={() => setPage('register')} onSignIn={() => setPage('signIn')} />;
}

type Page = 'about' | 'day' | 'home' | 'housing' | 'matches' | 'candidate' | 'compare' | 'me';

function firstPage({ profile, answers, preferences }: Setup): Page {
  if (!profile) return 'about';
  if (!answers) return 'day';
  return preferences ? 'matches' : 'housing';
}

/** After the sign-in. The first visit goes through the four steps, every later one starts with the matches. */
function Home({ token, initial, name, onSignOut }: {
  token: string; initial: Setup; name?: string; onSignOut: () => void;
}) {
  const [setup, setSetup] = useState(initial);
  const [page, setPage] = useState(() => firstPage(initial));
  /** Where an opened form returns to when the setup is already complete. */
  const [origin, setOrigin] = useState<'matches' | 'compare' | 'me'>('me');
  const [draft, setDraft] = useState<Partial<Answers>>(initial.answers ?? {});
  const [matches, setMatches] = useState<Matches | null>(null);
  const [error, setError] = useState('');
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [request, setRequest] = useState(0);
  const first = !isComplete(setup);

  useEffect(() => {
    if (first) return;
    let current = true;
    setMatches(null);
    setError('');
    readMatches(token).then(
      (result) => { if (current) setMatches(result); },
      (e) => { if (current) setError(messageOf(e)); },
    );
    return () => { current = false; };
  }, [token, first, request]);

  function edit(form: Page, from: typeof origin) {
    setDraft(setup.answers ?? {}); // drops changes that were not saved
    setOrigin(from);
    setPage(form);
  }

  /** New answers make the shown scores wrong, so the matches are read again. */
  function saved(change: Partial<Setup>, next: Page) {
    setSetup((old) => ({ ...old, ...change }));
    if (!first) setRequest((old) => old + 1);
    setPage(first ? next : origin === 'me' ? 'me' : 'matches');
  }

  switch (page) {
    case 'about':
      return (
        <AboutStep first={first} saved={setup.profile} name={name ?? ''}
          needsConsent={setup.profile === null && name === undefined}
          onBack={first ? onSignOut : () => setPage(origin)}
          onSave={async (profile) => {
            if (setup.profile === null) await giveConsent(token);
            saved({ profile: await saveProfile(token, profile) }, 'day');
          }} />
      );
    case 'day':
      return (
        <DayStep first={first} answers={draft} onChange={(change) => setDraft((old) => ({ ...old, ...change }))}
          onBack={() => setPage(first ? 'about' : origin)} onNext={() => setPage('home')} />
      );
    case 'home':
      return (
        <HomeStep first={first} answers={draft} onChange={(change) => setDraft((old) => ({ ...old, ...change }))}
          onBack={() => setPage('day')}
          onNext={async () => saved({ answers: await saveAnswers(token, draft as Answers) }, 'housing')} />
      );
    case 'housing':
      return (
        <HousingStep first={first} filter={!first && origin === 'matches'} saved={setup.preferences}
          onBack={() => setPage(first ? 'home' : origin)}
          onSave={async (preferences) =>
            saved({ preferences: await savePreferences(token, preferences) }, 'matches')} />
      );
    case 'me':
      return (
        <MyProfileScreen profile={setup.profile!} onAbout={() => edit('about', 'me')}
          onAnswers={() => edit('day', 'me')} onHousing={() => edit('housing', 'me')}
          onMatches={() => setPage('matches')} onSignOut={onSignOut} />
      );
    case 'candidate':
      if (candidate && matches?.method) {
        return (
          <CandidateScreen candidate={candidate} method={matches.method} onCompare={() => setPage('compare')}
            onBack={() => setPage('matches')} />
        );
      }
      break;
    case 'compare':
      if (candidate && matches?.method) {
        return (
          <CompatibilityScreen candidate={candidate} method={matches.method} onEdit={() => edit('day', 'compare')}
            onBack={() => setPage('candidate')} />
        );
      }
      break;
  }
  return (
    <MatchesScreen city={setup.preferences!.city} matches={matches} error={error}
      onRetry={() => setRequest((old) => old + 1)}
      onOpen={(chosen) => { setCandidate(chosen); setPage('candidate'); }}
      onFilter={() => edit('housing', 'matches')} onMe={() => setPage('me')} />
  );
}

/** The token stays in memory, so closing the app signs the student out. */
interface Session {
  token: string;
  setup: Setup;
  /** Known only right after the registration, where the consent is given too. */
  name?: string;
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [fontsLoaded, fontsError] = useFonts({
    Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold,
  });

  function leave() {
    if (session) signOut(session.token).catch(() => { /* the session also expires on the server */ });
    setSession(null);
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <StatusBar style="dark" />
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {(fontsLoaded || fontsError) && (session
            ? <Home key={session.token} token={session.token} initial={session.setup} name={session.name}
                onSignOut={leave} />
            : <Entrance onSignedIn={async (token, name) =>
                setSession({ token, setup: await readSetup(token), name })} />)}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
