import { supabase } from "../banco/supabaseClient";

// ⚠️ TEMPORÁRIO até implementar Auth
const ORGANIZER_ID = "bbf337ec-27b3-4ec9-ab9e-209c1790975e";

/* ============================
   GET ALL PLAYERS
============================ */
export async function getPlayers() {
  const { data, error } = await supabase
    .from("players")
    .select("*")
    .eq("organizer_id", ORGANIZER_ID)
    .order("nick", { ascending: true });

  if (error) {
    console.error("Erro ao buscar jogadores:", error.message);
    return [];
  }

  return data || [];
}

/* ============================
   UPSERT PLAYER
============================ */
export async function upsertPlayer(player) {
  if (!player?.nick) return;

  // verifica se já existe (respeitando organizer)
  const { data: existing, error: findError } = await supabase
    .from("players")
    .select("id")
    .eq("organizer_id", ORGANIZER_ID)
    .eq("nick", player.nick)
    .maybeSingle();

  if (findError) {
    console.error("Erro ao verificar jogador:", findError.message);
    return;
  }

  // UPDATE
  if (existing) {
    const { error } = await supabase
      .from("players")
      .update({
        name: player.name,
        guild: player.guild,
        phone: player.phone,
      })
      .eq("id", existing.id);

    if (error) {
      console.error("Erro ao atualizar jogador:", error.message);
    }

    return;
  }

  // INSERT
  const { error } = await supabase.from("players").insert({
    organizer_id: ORGANIZER_ID,
    nick: player.nick,
    name: player.name,
    guild: player.guild,
    phone: player.phone,
  });

  if (error) {
    console.error("Erro ao inserir jogador:", error.message);
  }
}

/* ============================
   DELETE PLAYER (por ID)
============================ */
export async function deletePlayer(id) {
  const { error } = await supabase
    .from("players")
    .delete()
    .eq("id", id)
    .eq("organizer_id", ORGANIZER_ID);

  if (error) {
    console.error("Erro ao remover jogador:", error.message);
  }
}
