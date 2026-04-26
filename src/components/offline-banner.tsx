import { StyleSheet, Text, View } from 'react-native';

interface OfflineBannerProps {
  visible: boolean;
  message: string;
}

export function OfflineBanner({ visible, message }: OfflineBannerProps) {
  if (!visible) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#592f2f',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
  },
  text: {
    color: '#ffdede',
    fontSize: 13,
  },
});
