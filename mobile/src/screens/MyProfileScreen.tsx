import { Text, View } from 'react-native';
import type { Profile } from '../api';
import { Initials } from '../illustrations';
import { Button, Note, Screen, styles, Tabs, Title } from '../ui';

/** FR-12. */
export function MyProfileScreen({ profile, onAbout, onAnswers, onHousing, onMatches, onSignOut }: {
  profile: Profile; onAbout: () => void; onAnswers: () => void; onHousing: () => void; onMatches: () => void;
  onSignOut: () => void;
}) {
  return (
    <Screen footer={<Tabs current="me" onMatches={onMatches} onMe={() => { /* already here */ }} />}>
      <Title hint="Меняй планы — мы подстроим подборку.">Твой профиль</Title>
      <View style={[styles.note, styles.pair, { alignItems: 'center' }]}>
        <Initials name={profile.displayName} inverted />
        <View style={styles.half}>
          <Text style={styles.label}>{profile.displayName}</Text>
          <Text style={styles.hint}>{profile.university}</Text>
        </View>
      </View>
      <Button title="Редактировать профиль" kind="soft" onPress={onAbout} />
      <Button title="Мои ответы на анкету" kind="soft" onPress={onAnswers} />
      <Button title="Предпочтения жилья" kind="soft" onPress={onHousing} />
      <Note title="Профиль виден в подборке">Скрыть его в этой версии пока нельзя.</Note>
      <Button title="Выйти из аккаунта" kind="plain" onPress={onSignOut} />
    </Screen>
  );
}
