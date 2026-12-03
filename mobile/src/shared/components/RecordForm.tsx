import { PropsWithChildren, useRef, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { colors, ui } from '../theme';
import { Button } from './Controls';
import { Screen } from './Screen';

export const RecordForm = ({
  children, onSave, onSaved,
}: PropsWithChildren<{ onSave: () => Promise<boolean>; onSaved: () => void }>) => {
  const [saving, setSaving] = useState(false);
  const inFlight = useRef(false);

  const submit = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setSaving(true);
    let saved = false;
    try {
      saved = await onSave();
    } catch {
      Alert.alert('保存できませんでした', '時間をおいてもう一度お試しください。');
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
    if (saved) onSaved();
  };

  return (
    <Screen keyboard>
      <View style={[ui.card, styles.fields, saving && styles.saving]} pointerEvents={saving ? 'none' : 'auto'}>
        {children}
      </View>
      <Button label={saving ? '保存中…' : '保存する'} disabled={saving} onPress={() => void submit()} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  fields: { gap: 17, borderColor: colors.line },
  saving: { opacity: 0.8 },
});
