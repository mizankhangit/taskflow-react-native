import { View, StyleSheet } from 'react-native';

import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import { SPACING } from '../../../constants/theme';

interface TodoInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export default function TodoInput({
  value,
  onChange,
  onSubmit,
}: TodoInputProps) {
  return (
    <View style={styles.container}>
      <View style={styles.inputWrapper}>
        <Input
          accessibilityLabel="New task"
          placeholder="Enter a new task..."
          value={value}
          onChangeText={onChange}
          onSubmitEditing={onSubmit}
          maxLength={100}
          returnKeyType="done"
        />
      </View>

      <Button
        title="Add"
        icon="add"
        onPress={onSubmit}
        disabled={!value.trim()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  inputWrapper: {
    flex: 1,
  },
});