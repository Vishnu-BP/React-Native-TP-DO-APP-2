import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Button } from 'react-native';
import { Todo } from '../../types';

type TodoListItemProps = {
  todo: Todo;
  onToggle: (id: string, currentStatus: boolean) => void;
  onDelete: (id: string) => void; // <-- ADDED
};

export default function TodoListItem({ todo, onToggle, onDelete }: TodoListItemProps) {
  return (
    <View style={styles.container}>
      {/* Checkbox */}
      <TouchableOpacity 
        style={styles.checkbox}
        onPress={() => onToggle(todo.id, todo.is_completed)}
      >
        {todo.is_completed && <View style={styles.checkboxFill} />}
      </TouchableOpacity>
      
      {/* Title */}
      <Text style={[styles.title, todo.is_completed && styles.titleCompleted]}>
        {todo.title}
      </Text>
      
      {/* Delete Button */}
      <View style={styles.deleteButton}>
        <Button title="X" color="red" onPress={() => onDelete(todo.id)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10, // Reduced padding
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  checkboxFill: {
    width: 16,
    height: 16,
    backgroundColor: '#007AFF',
    borderRadius: 2,
  },
  title: {
    fontSize: 16,
    flex: 1, // Make title take up available space
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  deleteButton: {
    marginLeft: 'auto', // Push delete button to the right
  },
});