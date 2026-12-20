import { useMemo } from 'react';

import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import Button from '@/components/ui/Button';
import { type ThemeColors } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

export default function NotFoundScreen() {
  const { colors: COLORS } = useAppTheme();

  const styles = useMemo(
    () => createStyles(COLORS),
    [COLORS]
  );

  const router = useRouter();

  return (
    <View style={styles.container}>
      <Ionicons
        name="compass-outline"
        size={72}
        color={COLORS.primary}
      />

      <Text style={styles.heading}>
        Page not found
      </Text>

      <Text style={styles.description}>
        The requested screen does not exist.
      </Text>

      <Button
        title="Go to Home"
        icon="home-outline"
        onPress={() => router.replace('/')}
      />
    </View>
  );
}

const createStyles = (COLORS: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: COLORS.background,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      gap: 16,
    },

    heading: {
      fontSize: 26,
      fontWeight: 'bold',
      color: COLORS.text,
    },

    description: {
      fontSize: 15,
      color: COLORS.textSecondary,
      textAlign: 'center',
    },
  });