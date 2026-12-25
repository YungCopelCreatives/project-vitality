"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Backend } from "./index";
import type { TableMap, TableName } from "@/lib/types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(url && anon);

let client: SupabaseClient | null = null;
export function supabase(): SupabaseClient {
  if (!supabaseConfigured) throw new Error("Supabase is not configured");
  if (!client) client = createClient(url!, anon!, { auth: { persistSession: true, autoRefreshToken: true } });
  return client;
}

const PHOTO_BUCKET = "progress-photos";

async function userId() {
  const { data } = await supabase().auth.getUser();
  if (!data.user) throw new Error("Please sign in again.");
  return data.user.id;
}

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

// Cloud mode. Every table has RLS "user_id = auth.uid()", so the anon key only ever sees the signed-in user's rows.
export const supabaseBackend: Backend = {
  mode: "cloud",
  async list<T extends TableName>(table: T) {
    const { data, error } = await supabase().from(table).select("*").order("created_at", { ascending: true });
    fail(error);
    return (data ?? []) as TableMap[T][];
  },
  async insert<T extends TableName>(table: T, row: Omit<TableMap[T], "id"> & { id?: string }) {
    const user_id = await userId();
    const { data, error } = await supabase()
      .from(table)
      .insert({ ...row, user_id })
      .select()
      .single();
    fail(error);
    return data as TableMap[T];
  },
  async update<T extends TableName>(table: T, id: string, patch: Partial<TableMap[T]>) {
    const { id: _ignore, user_id: _u, created_at: _c, ...rest } = patch as Record<string, unknown>;
    void _ignore; void _u; void _c;
    const { data, error } = await supabase().from(table).update(rest).eq("id", id).select().single();
    fail(error);
    return data as TableMap[T];
  },
  async remove(table, id) {
    const { error } = await supabase().from(table).delete().eq("id", id);
    fail(error);
  },
  async removeAll() {
    // Deletes the account and all rows via the delete_my_account() security-definer function (cascade).
    const uidv = await userId();
    const { data: files } = await supabase().storage.from(PHOTO_BUCKET).list(uidv, { limit: 1000 });
    if (files?.length) await supabase().storage.from(PHOTO_BUCKET).remove(files.map((f) => `${uidv}/${f.name}`));
    const { error } = await supabase().rpc("delete_my_account");
    fail(error);
    await supabase().auth.signOut();
  },
  async putPhoto(file, name) {
    const uidv = await userId();
    const path = `${uidv}/${Date.now()}-${name.replace(/[^a-z0-9.\-_]/gi, "")}`;
    const { error } = await supabase().storage.from(PHOTO_BUCKET).upload(path, file, { upsert: false });
    fail(error);
    return path;
  },
  async photoUrl(path) {
    const { data, error } = await supabase().storage.from(PHOTO_BUCKET).createSignedUrl(path, 60 * 30);
    if (error) return null;
    return data.signedUrl;
  },
  async deletePhoto(path) {
    const { error } = await supabase().storage.from(PHOTO_BUCKET).remove([path]);
    fail(error);
  },
};
