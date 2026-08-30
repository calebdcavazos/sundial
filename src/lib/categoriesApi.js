import { supabase } from "./supabaseClient.js";

function fromRow(row) {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
    goalMin: row.goal_minutes,
    archived: row.archived,
  };
}

export async function fetchCategories() {
  const { data, error } = await supabase.from("categories").select("*").order("created_at", { ascending: true });
  if (error) throw error;
  return data.map(fromRow);
}

export async function insertCategory({ name, color, goalMin }) {
  const { data, error } = await supabase
    .from("categories")
    .insert({ name, color, goal_minutes: goalMin })
    .select()
    .single();
  if (error) throw error;
  return fromRow(data);
}

export async function updateCategory(id, { name, color, goalMin, archived }) {
  const patch = {};
  if (name !== undefined) patch.name = name;
  if (color !== undefined) patch.color = color;
  if (goalMin !== undefined) patch.goal_minutes = goalMin;
  if (archived !== undefined) patch.archived = archived;

  const { data, error } = await supabase.from("categories").update(patch).eq("id", id).select().single();
  if (error) throw error;
  return fromRow(data);
}
