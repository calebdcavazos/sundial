import { supabase } from "./supabaseClient.js";
import { todayKey, last14DayKeys } from "./day.js";

export async function fetchRecentSessions() {
  const earliestDate = last14DayKeys()[13];
  const { data, error } = await supabase
    .from("sessions")
    .select("id, category_id, date, start_time, end_time, duration_seconds")
    .gte("date", earliestDate);
  if (error) throw error;
  return data;
}

export async function openSession(categoryId) {
  const { data, error } = await supabase
    .from("sessions")
    .insert({ category_id: categoryId, date: todayKey(), start_time: new Date().toISOString() })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function closeSession(sessionId, startedAtMs) {
  const durationSeconds = Math.max(0, Math.round((Date.now() - startedAtMs) / 1000));
  const { error } = await supabase
    .from("sessions")
    .update({ end_time: new Date().toISOString(), duration_seconds: durationSeconds })
    .eq("id", sessionId);
  if (error) throw error;
  return durationSeconds;
}
