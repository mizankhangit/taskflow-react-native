import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';

import {
  SPACING,
  RADIUS,
} from '@/constants/theme';

interface OptionChipsProps<T extends string> {
  value: T;
  options: readonly {
    label: string;
    value: T;
  }[];
  onChange: (value: T) => void;
  disabled?: boolean;
}

export default function OptionChips<T extends string>({
  value,
  options,
  onChange,
  disabled = false,
}: OptionChipsProps<T>) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container}>
      {options.map(option => {
        const active = value === option.value;

        return (
          <Pressable
            key={option.value}
            disabled={disabled}
            onPress={() => onChange(option.value)}
            accessibilityRole="button"
            accessibilityState={{
              selected: active,
              disabled,
            }}
            style={[
              styles.chip,
              {
                backgroundColor: active
                  ? colors.primary
                  : colors.primaryLight,

                opacity: disabled ? 0.5 : 1,
              },
            ]}
          >
            <Text
              style={{
                fontSize: 14,
                fontWeight: '500',
                color: active
                  ? colors.onPrimary
                  : colors.primary,
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },

  chip: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
});