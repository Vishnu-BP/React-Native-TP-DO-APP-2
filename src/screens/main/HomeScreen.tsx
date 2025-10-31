import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@clerk/clerk-expo';
import { useAppState } from '../../context/AppState';
import { v4 as uuidv4 } from 'uuid'; // For offline IDs
import { Todo, Group } from '../../types';

// Import Components
import TodoList from '../../components/todos/TodoList';
import AddTodoModal from '../../components/todos/AddTodoModal';
import GroupManager from '../../components/groups/GroupManager';

// Import API and Queue
import { 
  apiCreateTodo, 
  apiDeleteTodo, 
  apiCreateGroup, 
  apiUpdateTodo // Make sure this is imported
} from '../../services/api/todos';
import { 
  addToSyncQueue, 
  saveLocalTodos, 
  saveLocalGroups, 
  QueueAction 
} from '../../services/storage/localDB';

export default function HomeScreen() {
  const { signOut, userId } = useAuth();
  const { isOnline, todos, groups, setTodos, setGroups } = useAppState();
  
  const [todoModalVisible, setTodoModalVisible] = useState(false);
  const [groupModalVisible, setGroupModalVisible] = useState(false);

  // --- ACTION: ADD NEW GROUP ---
  const handleAddGroup = async (name: string) => {
    if (!userId) return;
    
    const now = new Date().toISOString();
    const localId = uuidv4(); // Create a temporary ID
    
    const newGroup: Group = {
      id: localId,
      name,
      user_id: userId,
      created_at: now,
    };
    
    // 1. Optimistic UI
    setGroups([...groups, newGroup]);
    // 2. Local Persistence
    await saveLocalGroups([...groups, newGroup]);
    
    const payload = { ...newGroup }; 
    
    if (isOnline) {
      // --- ONLINE Path ---
      const { error } = await apiCreateGroup(payload);
      if (error) {
        console.error('Failed to create group online, queueing.', error);
        const action: QueueAction = { id: localId, type: 'INSERT', table: 'groups', payload, timestamp: now };
        await addToSyncQueue(action);
      }
    } else {
      // --- OFFLINE Path ---
      const action: QueueAction = { id: localId, type: 'INSERT', table: 'groups', payload, timestamp: now };
      await addToSyncQueue(action);
    }
    setGroupModalVisible(false);
  };

  // --- ACTION: ADD NEW TODO ---
  const handleAddTodo = async (title: string, groupId: string) => {
    if (!userId) return;
    
    const now = new Date().toISOString();
    const localId = uuidv4();
    
    const newTodo: Todo = {
      id: localId,
      title,
      group_id: groupId,
      user_id: userId,
      is_completed: false,
      created_at: now,
      updated_at: now,
    };
    
    // 1. Optimistic UI & 2. Local Persistence
    const newTodos = [...todos, newTodo];
    setTodos(newTodos);
    await saveLocalTodos(newTodos);
    
    const payload = { ...newTodo };
    
    if (isOnline) {
      // --- ONLINE Path ---
      const { error } = await apiCreateTodo(payload);
      if (error) {
        console.error('Failed to create todo online, queueing.', error);
        const action: QueueAction = { id: localId, type: 'INSERT', table: 'todos', payload, timestamp: now };
        await addToSyncQueue(action);
      }
    } else {
      // --- OFFLINE Path ---
      const action: QueueAction = { id: localId, type: 'INSERT', table: 'todos', payload, timestamp: now };
      await addToSyncQueue(action);
    }
    setTodoModalVisible(false);
  };

  // --- ACTION: DELETE A TODO ---
  const handleDeleteTodo = async (id: string) => {
    const now = new Date().toISOString();
    
    // 1. Optimistic UI & 2. Local Persistence
    const newTodos = todos.filter(t => t.id !== id);
    setTodos(newTodos);
    await saveLocalTodos(newTodos);
    
    // For DELETE, the payload just needs the ID
    const payload = { id };
    
    if (isOnline) {
      // --- ONLINE Path ---
      const { error } = await apiDeleteTodo(id);
      if (error) {
        console.error('Failed to delete todo online, queueing.', error);
        const action: QueueAction = { id: `delete-${id}`, type: 'DELETE', table: 'todos', payload, timestamp: now };
        await addToSyncQueue(action);
      }
    } else {
      // --- OFFLINE Path ---
      const action: QueueAction = { id: `delete-${id}`, type: 'DELETE', table: 'todos', payload, timestamp: now };
      await addToSyncQueue(action);
    }
  };
  
  // --- ACTION: TOGGLE A TODO ---
  const handleToggleTodo = async (id: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    const now = new Date().toISOString();
    
    // 1. Optimistic UI & 2. Local Persistence
    const optimisticUpdates = todos.map(t => 
      t.id === id ? { ...t, is_completed: newStatus, updated_at: now } : t
    );
    setTodos(optimisticUpdates);
    await saveLocalTodos(optimisticUpdates);

    // 3. Create the update payload
    const payload = { id, is_completed: newStatus, updated_at: now };

    if (isOnline) {
      // --- ONLINE Path ---
      const { error } = await apiUpdateTodo(id, payload);
      if (error) {
        console.error('Failed to update todo online, queueing.', error);
        const action: QueueAction = { id: `update-${id}`, type: 'UPDATE', table: 'todos', payload, timestamp: now };
        await addToSyncQueue(action);
      }
    } else {
      // --- OFFLINE Path ---
      const action: QueueAction = { id: `update-${id}`, type: 'UPDATE', table: 'todos', payload, timestamp: now };
      await addToSyncQueue(action);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* --- HEADER --- */}
      <View style={styles.header}>
        <Text style={styles.title}>My Tasks</Text>
        <Button title="Groups" onPress={() => setGroupModalVisible(true)} />
        <Button title="Log Out" onPress={() => signOut()} color="#FF3B30" />
      </View>
      
      {/* --- TODO LIST --- */}
      <TodoList onToggleTodo={handleToggleTodo} onDeleteTodo={handleDeleteTodo} />
      
      {/* --- ADD TODO FAB --- */}
      <TouchableOpacity style={styles.fab} onPress={() => setTodoModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* --- ADD TODO MODAL --- */}
      <Modal
        visible={todoModalVisible}
        animationType="slide"
        onRequestClose={() => setTodoModalVisible(false)}
      >
        <SafeAreaView style={{flex: 1}}>
          <AddTodoModal onAddTodo={handleAddTodo} />
          <Button title="Close" onPress={() => setTodoModalVisible(false)} />
        </SafeAreaView>
      </Modal>

      {/* --- GROUP MANAGER MODAL --- */}
      <Modal
        visible={groupModalVisible}
        animationType="slide"
        onRequestClose={() => setGroupModalVisible(false)}
      >
        <SafeAreaView style={{flex: 1}}>
          <GroupManager onAddGroup={handleAddGroup} />
          <Button title="Close" onPress={() => setGroupModalVisible(false)} />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

// --- STYLES ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f0f0' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  title: { fontSize: 24, fontWeight: 'bold' },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8, // Android shadow
  },
  fabText: {
    fontSize: 30,
    color: 'white',
    lineHeight: 30, // Center the '+'
  }
});