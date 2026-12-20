import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import OptionChips from
  '@/components/ui/OptionChips';

import { useAppTheme } from '@/hooks/useAppTheme';

import { SPACING } from '@/constants/theme';

import type {
  PriorityFilter,
  TodoSort,
  TodoQueryOptions,
} from '../types/todo.types';

interface TodoAdvancedFiltersProps {
  value: TodoQueryOptions;
  categories: string[];
  onChange: (value: TodoQueryOptions) => void;
}

export default function TodoAdvancedFilters({
  value,
  categories,
  onChange,
}: TodoAdvancedFiltersProps) {
  const { colors } = useAppTheme();

  const labelStyle = [
    styles.label,
    { color: colors.text },
  ];

  return (
    <View style={styles.container}>
      <Text style={labelStyle}>
        Priority
      </Text>

      <OptionChips<PriorityFilter>
        value={value.priority}
        options={[
          { label: 'All', value: 'all' },
          { label: 'High', value: 'high' },
          { label: 'Medium', value: 'medium' },
          { label: 'Low', value: 'low' },
        ]}
        onChange={priority =>
          onChange({ ...value, priority })
        }
      />

      <Text style={labelStyle}>
        Category
      </Text>

      <OptionChips<string>
        value={value.category}
        options={[
          {
            label: 'All categories',
            value: '',
          },
          ...categories.map(category => ({
            label: category,
            value: category,
          })),
        ]}
        onChange={category =>
          onChange({ ...value, category })
        }
      />

      <Text style={labelStyle}>
        Sort by
      </Text>

      <OptionChips<TodoSort>
        value={value.sortBy}
        options={[
          { label: 'Newest', value: 'newest' },
          { label: 'Oldest', value: 'oldest' },
          { label: 'Priority', value: 'priority' },
          { label: 'Due Date', value: 'dueDate' },
        ]}
        onChange={sortBy =>
          onChange({ ...value, sortBy })
        }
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