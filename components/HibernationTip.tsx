import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { createTranslator, type Locale } from '../lib/i18n';

// The one-time tip on This Week (T-406): turn off Android's "Manage app if unused" so
// notifications keep coming. The picture is the setting as it looks on a Pixel, switched off.
const SETTING_PICTURE = require('../assets/tips/manage-app-if-unused.png');

export default function HibernationTip({
  locale,
  onOpenSettings,
  onClose,
}: {
  locale: Locale;
  onOpenSettings: () => void;
  onClose: () => void;
}) {
  const tr = createTranslator(locale);
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{tr('hibernation.title')}</Text>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={tr('hibernation.close')} hitSlop={12}>
          <Text style={styles.close}>✕</Text>
        </Pressable>
      </View>
      <Text style={styles.body}>{tr('hibernation.body')}</Text>
      <Image
        source={SETTING_PICTURE}
        style={styles.picture}
        resizeMode="contain"
        accessible
        accessibilityLabel={tr('hibernation.imageLabel')}
      />
      <Pressable onPress={onOpenSettings} accessibilityRole="button" style={styles.button}>
        <Text style={styles.buttonText}>{tr('hibernation.open')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 16, marginTop: 12, padding: 14, borderRadius: 12, backgroundColor: '#eaf3e6' },
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  title: { flex: 1, fontSize: 15, fontWeight: '700', color: '#22331f' },
  close: { fontSize: 16, color: '#566658' },
  body: { marginTop: 6, fontSize: 13, lineHeight: 19, color: '#4a5c4d' },
  picture: { marginTop: 10, width: '100%', aspectRatio: 832 / 260, borderRadius: 8 },
  button: { marginTop: 12, alignSelf: 'flex-start', backgroundColor: '#336f3c', borderRadius: 8, paddingVertical: 10, paddingHorizontal: 14 },
  buttonText: { fontSize: 14, fontWeight: '700', color: '#fff' },
});
