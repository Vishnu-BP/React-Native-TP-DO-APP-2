import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet } from 'react-native';
import { useAppState } from '../../context/AppState';
import { Picker } from '@react-native-picker/picker';

type AddTodoModalProps = {
  onAddTodo: (title: string, groupId: string) => void;
};

export default function AddTodoModal({ onAddTodo }: AddTodoModalProps) {
  const groups = useAppState(state => state.groups);
  const [title, setTitle] = useState('');
  // Default to the first group, or empty string if no groups
  const [selectedGroup, setSelectedGroup] = useState(groups[0]?.id || '');

  const handleAdd = () => {
    if (!title.trim()) {
      alert('Please enter a title.');
      return;
    }
    if (!selectedGroup) {
      alert('Please create a group first.');
      return;
    }
    onAddTodo(title.trim(), selectedGroup);
    setTitle('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add New Todo</Text>
      <TextInput
        style={styles.input}
        placeholder="Todo title (e.g., Buy milk)"
        value={title}
        onChangeText={setTitle}
      />
      <Text style={styles.label}>Assign to Group:</Text>
      <Picker
        selectedValue={selectedGroup}
        onValueChange={(itemValue) => setSelectedGroup(itemValue)}
      >
        {groups.length === 0 ? (
          <Picker.Item label="Please create a group first" value="" />
        ) : (
          groups.map(group => (
            <Picker.Item key={group.id} label={group.name} value={group.id} />
          ))
        )}
      </Picker>
      <Button title="Add Todo" onPress={handleAdd} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 60, height: '100%' }, // Added paddingTop
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginBottom: 20, borderRadius: 5 },
  label: { fontSize: 16, marginBottom: 10 },
});