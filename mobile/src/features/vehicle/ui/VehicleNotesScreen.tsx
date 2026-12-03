import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Image, StyleSheet, Text, View } from 'react-native';
import { executeQuery } from '../../../infrastructure/db/database';
import { EmptyState } from '../../../shared/components/Controls';
import { Screen } from '../../../shared/components/Screen';
import { ui } from '../../../shared/theme';

type VehicleNotes = {
  id: string;
  name: string | null;
  notes: string | null;
  photo_uri: string | null;
};

export const VehicleNotesScreen = () => {
  const [profiles, setProfiles] = useState<VehicleNotes[] | null>(null);
  const [failed, setFailed] = useState(false);

  useFocusEffect(useCallback(() => {
    let active = true;
    setFailed(false);
    void executeQuery<VehicleNotes>(
      'SELECT id, name, notes, photo_uri FROM vehicles WHERE notes IS NOT NULL OR photo_uri IS NOT NULL ORDER BY created_at DESC;',
    ).then((rows) => {
      if (active) setProfiles(rows);
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => { active = false; };
  }, []));

  return (
    <Screen>
      {failed || !profiles?.length ? (
        <EmptyState icon="car" title={failed ? '車両資料を読み込めませんでした' : profiles ? '車両資料はありません' : '読み込み中…'} />
      ) : profiles.map((profile) => (
        <View key={profile.id} style={[ui.card, styles.profile]}>
          <Text accessibilityRole="header" style={ui.section}>{profile.name || '車両資料'}</Text>
          {profile.photo_uri && (
            <Image
              source={{ uri: profile.photo_uri }}
              resizeMode="contain"
              style={styles.photo}
              accessibilityLabel="車両資料の画像"
              accessible
            />
          )}
          {profile.notes && <Text style={ui.muted} selectable>{profile.notes}</Text>}
        </View>
      ))}
    </Screen>
  );
};

const styles = StyleSheet.create({
  profile: { gap: 14 },
  photo: { width: '100%', height: 145, borderRadius: 12 },
});
