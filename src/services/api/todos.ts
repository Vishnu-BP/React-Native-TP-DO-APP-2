import { supabase } from '../../lib/supabase';
import { Todo, Group } from '../../types';

// Note: RLS (Row Level Security) is already handling user auth.
// We just need to ensure we pass the 'user_id' on creation.

// --- GROUP API ---

export const apiCreateGroup = async (group: Partial<Group>) => {
  return await supabase.from('groups').insert(group).select().single();
};

export const apiRenameGroup = async (id: string, name: string) => {
  return await supabase.from('groups').update({ name }).eq('id', id);
};

export const apiDeleteGroup = async (id: string) => {
  // RLS 'ON DELETE CASCADE' will also delete all todos in this group
  return await supabase.from('groups').delete().eq('id', id);
};

// --- TODO API ---

export const apiCreateTodo = async (todo: Partial<Todo>) => {
  return await supabase.from('todos').insert(todo).select().single();
};

export const apiUpdateTodo = async (id: string, updates: Partial<Todo>) => {
  // updated_at is handled by the DB trigger
  return await supabase.from('todos').update(updates).eq('id', id);
};

export const apiDeleteTodo = async (id: string) => {
  return await supabase.from('todos').delete().eq('id', id);
};