// src/services/tournamentsService.js

import { supabase } from "../banco/supabaseClient";

// ⚠️ TEMPORÁRIO até implementar Auth
const ORGANIZER_ID = "bbf337ec-27b3-4ec9-ab9e-209c1790975e";

/* ============================
   GET TOURNAMENT BY ID
============================ */
export async function getTournamentById(id) {
  const { data, error } = await supabase
    .from("tournaments")
    .select("*")
    .eq("id", id)
    .eq("organizer_id", ORGANIZER_ID)
    .single();

  if (error) {
    console.error("Erro ao buscar torneio:", error);
    return null;
  }

  return data;
}

/* ============================
   UPDATE TOURNAMENT
============================ */
export async function updateTournament(id, updatedData) {
  const { error } = await supabase
    .from("tournaments")
    .update(updatedData)
    .eq("id", id)
    .eq("organizer_id", ORGANIZER_ID);

  if (error) {
    console.error("Erro ao atualizar torneio:", error);
  }
}

/* ============================
   ADD TOURNAMENT
============================ */
export async function addTournament(novo) {
  try {
    /* 1️⃣ Buscar ou criar season */
    const month = parseInt(novo.seasonMonth);
    const year = parseInt(novo.seasonYear);

    let { data: season } = await supabase
      .from("seasons")
      .select("id")
      .eq("organizer_id", ORGANIZER_ID)
      .eq("month", month)
      .eq("year", year)
      .maybeSingle();

    if (!season) {
      const { data: createdSeason, error: seasonError } = await supabase
        .from("seasons")
        .insert({
          organizer_id: ORGANIZER_ID,
          month,
          year,
        })
        .select()
        .single();

      if (seasonError) throw seasonError;

      season = createdSeason;
    }

    /* 2️⃣ Converter valor monetário */
    const entryFeeNumber = novo.entryFee
      ? parseFloat(novo.entryFee.replace(/\./g, "").replace(",", "."))
      : null;

    /* 3️⃣ Inserir torneio */
    const { data: tournament, error: tournamentError } = await supabase
      .from("tournaments")
      .insert({
        organizer_id: ORGANIZER_ID,
        season_id: season.id,
        name: novo.name,
        rules: novo.description,
        entry_fee: entryFeeNumber,
        start_date: novo.date,
        status: "draft", // banco só aceita esses valores
        results: novo.results,
      })
      .select()
      .single();

    if (tournamentError) throw tournamentError;

    /* 4️⃣ Vincular jogadores */
    if (novo.players?.length) {
      const inserts = novo.players.map((playerId) => ({
        tournament_id: tournament.id,
        player_id: playerId,
      }));

      const { error: playersError } = await supabase
        .from("tournament_players")
        .insert(inserts);

      if (playersError) throw playersError;
    }

    return tournament;
  } catch (err) {
    console.error("Erro ao criar torneio:", err.message);
  }
}

/* ============================
   GET ALL TOURNAMENTS (LISTAGEM)
============================ */
export async function getTournaments() {
  const { data, error } = await supabase
    .from("tournaments")
    .select(
      `
      *,
      seasons ( month, year )
    `,
    )
    .eq("organizer_id", ORGANIZER_ID)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erro ao buscar torneios:", error.message);
    return [];
  }

  return data.map((t) => ({
    ...t,
    season: t.seasons ? `${t.seasons.month}/${t.seasons.year}` : "",
  }));
}

/* ============================
   DELETE TOURNAMENT
============================ */
export async function deleteTournament(id) {
  const { error } = await supabase
    .from("tournaments")
    .delete()
    .eq("id", id)
    .eq("organizer_id", ORGANIZER_ID);

  if (error) {
    console.error("Erro ao deletar torneio:", error.message);
  }
}

/* ============================
   GET TOURNAMENT WITH PLAYERS
============================ */
export async function getTournamentWithPlayers(id) {
  const { data: tournament, error } = await supabase
    .from("tournaments")
    .select(
      `
      *,
      seasons ( month, year )
    `,
    )
    .eq("id", id)
    .eq("organizer_id", ORGANIZER_ID)
    .single();

  if (error) {
    console.error("Erro ao buscar torneio:", error);
    return null;
  }

  const { data: players } = await supabase
    .from("tournament_players")
    .select(
      `
      players ( id, nick, guild )
    `,
    )
    .eq("tournament_id", id);

  return {
    ...tournament,
    season: tournament.seasons
      ? `${tournament.seasons.month}/${tournament.seasons.year}`
      : "",
    players: players?.map((p) => p.players) || [],
  };
}

export function calculatePositions(results) {
  const bracket8 = results?.bracket8 || [];
  const bracket4 = results?.bracket4 || [];
  const bracket2 = results?.bracket2 || [];
  const champion = results?.champion || null;

  const vice = bracket2.find((n) => n !== champion);

  const top4 = bracket4.filter((n) => n && !bracket2.includes(n));

  const top8 = bracket8.filter((n) => n && !bracket4.includes(n));

  return {
    champion,
    vice,
    top4,
    top8,
  };
}
