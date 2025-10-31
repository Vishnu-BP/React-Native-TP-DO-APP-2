// Corresponds to the 'groups' Supabase table
export type Group = {
  id: string; // uuid PK
  user_id: string;
  name: string;
  created_at: string;
};

// Corresponds to the 'todos' Supabase table
export type Todo = {
  id: string; // uuid PK
  user_id: string;
  group_id: string; // Foreign key to Group.id
  title: string;
  description?: string;
  is_completed: boolean;
  created_at: string; // For automatic sorting
  updated_at: string; // For "latest update wins" sync
};