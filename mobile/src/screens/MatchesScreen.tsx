import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { type Candidate, type Fact, type Matches, messageOf, readMatches } from '../api';
import { Button, colors, ErrorText, styles } from '../ui';

/** NFR-10: how the score was made, next to every score. */
function ScoreNotice({ method }: { method: 'model' | 'rules' }) {
  const how = method === 'model' ? 'a trained model' : 'fixed rules, not by a trained model';
  return (
    <Text style={styles.hint}>
      Scores are calculated automatically by {how}. They compare answers and do not predict how you will get along.
    </Text>
  );
}

const points = (score: number) => `${Math.round(score * 100)} of 100`;

function Facts({ title, facts }: { title: string; facts: Fact[] }) {
  if (facts.length === 0) return null;
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{title}</Text>
      {facts.map((fact) => (
        <View key={fact.topic}>
          <Text style={styles.body}>{fact.topic}</Text>
          <Text style={styles.hint}>You: {fact.you}. Candidate: {fact.candidate}.</Text>
        </View>
      ))}
    </View>
  );
}

/** FR-06 to FR-09 and FR-14: the ranked list, and the comparison with one candidate. */
export function MatchesScreen({ token, onEdit, onSignOut }: {
  token: string; onEdit: () => void; onSignOut: () => void;
}) {
  const [matches, setMatches] = useState<Matches | null>(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState<Candidate | null>(null);

  const load = useCallback(async () => {
    setError('');
    setMatches(null);
    try {
      setMatches(await readMatches(token));
    } catch (e) {
      setError(messageOf(e));
    }
  }, [token]);
  useEffect(() => { void load(); }, [load]);

  if (open && matches?.method) {
    return (
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.title}>{open.displayName}</Text>
        <Text style={styles.body}>{open.university}, {open.city}</Text>
        <Text style={styles.section}>Compatibility: {points(open.score)}</Text>
        <ScoreNotice method={matches.method} />
        <Facts title="What you have in common" facts={open.similarities} />
        <Facts title="Where you differ" facts={open.differences} />
        <Button title="Back to matches" secondary onPress={() => setOpen(null)} />
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.title}>Matches</Text>
      {error !== '' && (
        <View style={styles.card}>
          <ErrorText>{error}</ErrorText>
          <Button title="Retry" onPress={load} />
        </View>
      )}
      {!matches && !error && <ActivityIndicator accessibilityLabel="Loading matches" color={colors.primary} />}
      {matches?.candidates.length === 0 && (
        <Text style={styles.body}>No candidates match your constraints. Make a condition optional to see more.</Text>
      )}
      {matches?.method && <ScoreNotice method={matches.method} />}
      {matches?.candidates.map((candidate) => (
        <Pressable key={candidate.id} accessibilityRole="button" style={styles.card}
          accessibilityLabel={`Compare with ${candidate.displayName}, ${points(candidate.score)}`}
          onPress={() => setOpen(candidate)}>
          <View style={styles.row}>
            <Text style={styles.label}>{candidate.displayName}</Text>
            <Text style={styles.label}>{points(candidate.score)}</Text>
          </View>
          <Text style={styles.hint}>{candidate.university}, {candidate.city}</Text>
        </Pressable>
      ))}
      <Button title="Change my answers" secondary onPress={onEdit} />
      <Button title="Sign out" secondary onPress={onSignOut} />
    </ScrollView>
  );
}
