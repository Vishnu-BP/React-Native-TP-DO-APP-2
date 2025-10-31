import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useAppState } from '../../context/AppState';
import TodoListItem from './TodoListItem';
import { Todo } from '../../types';

// --- Automatic Sorting Logic (Required) ---
const sortTodos = (todos: Todo[]) => {
  return [...todos].sort((a, b) => {
    // 1. Incomplete tasks first
    if (a.is_completed !== b.is_completed) {
      return a.is_completed ? 1 : -1;
    }
    // 2. Then by created_at (newest at top)
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
};

// --- Network Indicator (Required) ---
const NetworkIndicator = () => {
  const isOnline = useAppState(state => state.isOnline);

  if (isOnline) {
    return <View style={[styles.indicator, styles.online]}><Text style={styles.indicatorText}>Online</Text></View>;
  }

  return <View style={[styles.indicator, styles.offline]}><Text style={styles.indicatorText}>Offline Mode</Text></View>;
};

type TodoListProps = {
  onToggleTodo: (id: string, currentStatus: boolean) => void;
  onDeleteTodo: (id: string) => void; // <-- ADDED
};

export default function TodoList({ onToggleTodo, onDeleteTodo }: TodoListProps) {
  const todos = useAppState(state => state.todos);
  const sortedTodos = sortTodos(todos);

  return (
    <View style={styles.container}>
      <NetworkIndicator />
      <FlatList
        data={sortedTodos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TodoListItem 
            todo={item} 
            onToggle={onToggleTodo} 
            onDelete={onDeleteTodo} // <-- PASS PROP
          />
        )}
        ListEmptyComponent={() => (
          <Text style={styles.emptyText}>No tasks yet. Add one!</Text>
        )}
        style={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9' },
  list: { paddingHorizontal: 16 },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999' },
  indicator: {
    padding: 10,
    alignItems: 'center',
  },
  indicatorText: {
    color: 'white',
    fontWeight: 'bold',
  },
  online: {
    backgroundColor: '#4CAF50', // Green
  },
  offline: {
    backgroundColor: '#F44336', // Red
  },
});