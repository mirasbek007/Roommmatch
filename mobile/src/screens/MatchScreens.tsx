import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import type { Candidate, Fact, Matches } from '../api';
import { PersonDrawing } from '../illustrations';
import { cityName, closeness, topicName, valueName } from '../russian';
import { Button, colors, ErrorText, Note, Screen, styles, Tabs, Title } from '../ui';

type Method = 'model' | 'rules';

const percent = (share: number) => `${Math.round(share * 100)}%`;

/** NFR-10: how the score was made, next to every score. */
const methodText = (method: Method) =>
  `Оценку автоматически считает ${method === 'model' ? 'обученная модель' : 'набор правил, а не обученная модель'}. `
  + 'Она сравнивает ответы и не предсказывает, уживётесь ли вы.';

const where = (candidate: Candidate) => `${candidate.university} · ${cityName(candidate.city)}`;

/** FR-06 to FR-08 and FR-14: the ranked list. */
export function MatchesScreen({ city, matches, error, onRetry, onOpen, onFilter, onMe }: {
  city: string; matches: Matches | null; error: string; onRetry: () => void;
  onOpen: (candidate: Candidate) => void; onFilter: () => void; onMe: () => void;
}) {
  const [best, ...others] = matches?.candidates ?? [];
  return (
    <Screen
      action={(
        <Pressable accessibilityRole="button" onPress={onFilter}
          style={[styles.button, styles.plain]}>
          <Text style={[styles.buttonText, styles.accentText]}>Фильтры</Text>
        </Pressable>
      )}
      footer={<Tabs current="matches" onMatches={onRetry} onMe={onMe} />}
    >
      <Title hint={`${cityName(city)} · сначала самые похожие ответы`}>Твои люди рядом</Title>
      {error !== '' && (
        <View style={styles.card}>
          <ErrorText>{error}</ErrorText>
          <Button title="Попробовать ещё раз" onPress={onRetry} />
        </View>
      )}
      {!matches && !error && <ActivityIndicator accessibilityLabel="Загружаем подборку" color={colors.primary} />}
      {matches && !best && (
        <View style={styles.card}>
          <Text style={styles.label}>Пока никто не подошёл</Text>
          <Text style={styles.body}>Сделай одно из обязательных условий необязательным, чтобы увидеть больше людей.</Text>
          <Button title="Изменить фильтры" onPress={onFilter} />
        </View>
      )}
      {matches?.method && <Note title="Как считается совместимость">{methodText(matches.method)}</Note>}
      {best && (
        <View style={styles.card}>
          <PersonDrawing />
          <View style={styles.row}>
            <Text style={[styles.name, styles.half]}>{best.displayName}</Text>
            <Text style={[styles.label, styles.accentText]}>{percent(best.score)}</Text>
          </View>
          <Text style={styles.hint}>{where(best)}</Text>
          {best.similarities.length > 0 && (
            <Text style={styles.success}>
              Похожие ответы: {best.similarities.map((fact) => topicName(fact.topic).toLowerCase()).join(' · ')}
            </Text>
          )}
          <Button title="Посмотреть профиль" onPress={() => onOpen(best)} />
        </View>
      )}
      {others.map((candidate) => (
        <Pressable key={candidate.id} accessibilityRole="button" style={styles.person}
          accessibilityLabel={`${candidate.displayName}, ${candidate.university}, ${percent(candidate.score)}`}
          onPress={() => onOpen(candidate)}>
          <Text style={[styles.label, styles.personName]}>{candidate.displayName} · {candidate.university}</Text>
          <Text style={styles.accent}>{percent(candidate.score)}</Text>
        </Pressable>
      ))}
    </Screen>
  );
}

/** FR-10. */
export function CandidateScreen({ candidate, method, onCompare, onBack }: {
  candidate: Candidate; method: Method; onCompare: () => void; onBack: () => void;
}) {
  const topics = (title: string, facts: Fact[], chosen: boolean) => facts.length > 0 && (
    <View style={styles.field}>
      <Text style={styles.label}>{title}</Text>
      <View style={styles.options}>
        {facts.map((fact) => (
          <View key={fact.topic} style={[styles.option, { flexBasis: 'auto' }, chosen && styles.selected]}>
            <Text style={[styles.optionText, chosen && styles.accentText]}>{topicName(fact.topic)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
  return (
    <Screen onBack={onBack} footer={<>
      <Button title="Сравнить наши ответы" onPress={onCompare} />
      <Button title="Вернуться к рекомендациям" kind="plain" onPress={onBack} />
    </>}>
      <PersonDrawing />
      <Title hint={where(candidate)}>{candidate.displayName}</Title>
      <Note title={`${percent(candidate.score)} · совместимость`}>{methodText(method)}</Note>
      {topics('В чём вы похожи', candidate.similarities, true)}
      {topics('Что стоит обсудить', candidate.differences, false)}
    </Screen>
  );
}

function Comparison({ fact }: { fact: Fact }) {
  const share = closeness(fact);
  return (
    <View style={{ gap: 5 }}>
      <View style={styles.row}>
        <Text style={styles.label}>{topicName(fact.topic)}</Text>
        <Text style={styles.accent}>
          {share !== null ? percent(share) : fact.you === fact.candidate ? 'совпадает' : 'отличается'}
        </Text>
      </View>
      <Text style={styles.hint}>Ты: {valueName(fact.you)} · Кандидат: {valueName(fact.candidate)}</Text>
      {share !== null && (
        <View style={styles.track}><View style={[styles.fill, { width: `${share * 100}%` }]} /></View>
      )}
    </View>
  );
}

/** FR-09: the comparison describes the answers. It does not explain how the score was made. */
export function CompatibilityScreen({ candidate, method, onEdit, onBack }: {
  candidate: Candidate; method: Method; onEdit: () => void; onBack: () => void;
}) {
  return (
    <Screen onBack={onBack} footer={<>
      <Button title="Назад к профилю" onPress={onBack} />
      <Button title="Уточнить мои ответы" kind="plain" onPress={onEdit} />
    </>}>
      <Title hint="Сравнение ответов по ключевым привычкам.">Совместимость</Title>
      <View style={styles.note}>
        <Text style={styles.score}>{percent(candidate.score)}</Text>
        <Text style={styles.accent}>{method === 'model' ? 'ОЦЕНКА МОДЕЛИ' : 'ОЦЕНКА ПО ПРАВИЛАМ'}</Text>
        <Text style={styles.hint}>{methodText(method)}</Text>
      </View>
      {[...candidate.similarities, ...candidate.differences].map((fact) => (
        <Comparison key={fact.topic} fact={fact} />
      ))}
      <Text style={styles.hint}>Процент у темы показывает, насколько близки ваши два ответа.</Text>
    </Screen>
  );
}
