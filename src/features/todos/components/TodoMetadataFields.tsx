
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import Input from '@/components/ui/Input';

import OptionChips from
  '@/components/ui/OptionChips';

import { SPACING } from '@/constants/theme';

import { useAppTheme } from '@/hooks/useAppTheme';

import type {
  TodoMetadata,
  TodoPriority,
} from '../types/todo.types';

import {
  isValidDateOnly,
} from '../utils/todo.utils';

interface TodoMetadataFieldsProps {
  value: TodoMetadata;
  onChange: (value: TodoMetadata) => void;
}

export default function TodoMetadataFields({
  value,
  onChange,
}: TodoMetadataFieldsProps) {
  const { colors } = useAppTheme();

  const dueDateError =
    value.dueDate &&
    !isValidDateOnly(value.dueDate)
      ? 'Enter a valid date (YYYY-MM-DD)'
      : undefined;

  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.label,
          { color: colors.text },
        ]}
      >
        Priority
      </Text>

      <OptionChips<TodoPriority>
        value={value.priority}
        options={[
          { label: 'Low', value: 'low' },
          { label: 'Medium', value: 'medium' },
          { label: 'High', value: 'high' },
        ]}
        onChange={priority => {
          onChange({
            ...value,
            priority,
          });
        }}
      />

      <Input
        label="Category"
        value={value.category}
        placeholder="Work, Learning, Personal..."
        maxLength={30}
        onChangeText={category => {
          onChange({
            ...value,
            category,
          });
        }}
      />

      <Input
        label="Due Date (Optional)"
        value={value.dueDate ?? ''}
        placeholder="YYYY-MM-DD"
        maxLength={10}
        error={dueDateError}
        autoCorrect={false}
        onChangeText={dueDate => {
          onChange({
            ...value,
            dueDate: dueDate || null,
          });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.md,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
  },
});
