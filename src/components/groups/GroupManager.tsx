import React, { useState } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet } from 'react-native';
import { useAppState } from '../../context/AppState';

type GroupManagerProps = {
  onAddGroup: (name: string) => void;
  // Note: We are only implementing Add. Rename/Delete would follow the same pattern.
};

export default function GroupManager({ onAddGroup }: GroupManagerProps) {
  const groups = useAppState(state => state.groups);
  const [newName, setNewName] = useState('');

  const handleAdd = () => {
    if (newName.trim()) {
      onAddGroup(newName.trim());
      setNewName('');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Manage Groups</Text>
      <FlatList
        data={groups}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.groupItem}>
            <Text>{item.name}</Text>
          </View>
        )}
        ListEmptyComponent={<Text>No groups yet.</Text>}
      />
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="New group name"
          value={newName}
          onChangeText={setNewName}
        />
        <Button title="Add" onPress={handleAdd} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 60, height: '100%' }, // Added paddingTop for modal view
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  groupItem: { padding: 10, borderBottomWidth: 1, borderBottomColor: '#ccc' },
  inputContainer: { flexDirection: 'row', marginTop: 10 },
  input: { flex: 1, borderWidth: 1, borderColor: '#ccc', padding: 8, marginRight: 10, borderRadius: 5 },
});