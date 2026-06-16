import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase =
  supabaseUrl && serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey)
    : null;

export async function savePlayerOnline(playerId: string, name: string) {
  if (!supabase) return;

  await supabase.from("players").upsert({
    id: playerId,
    name,
    last_seen_at: new Date().toISOString()
  });
}
