import { supabase } from "./supabaseClient";

/* ============================
   TOURNAMENTS
============================ */

export async function getTournaments() {
  const { data, error } = await supabase
    .from("tournaments")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erro ao buscar torneios:", error);
    return [];
  }

  // Padroniza retorno para o front
  return (data || []).map((t) => ({
    ...t,

    // alias organizados
    seasonMonth: t.season_month,
    seasonYear: t.season_year,

    top8: t.results?.top8 || [],
    top4: t.results?.top4 || [],
    top2: t.results?.top2 || [],

    bracket8: t.results?.bracket8 || [],
    bracket4: t.results?.bracket4 || [],
    bracket2: t.results?.bracket2 || [],

    champion: t.results?.champion || null,
    thirdPlace: t.results?.thirdPlace || null,
  }));
}

export async function addTournament(tournament) {
  const payload = {
    name: tournament.name,
    date: tournament.date,
    description: tournament.description || "",
    status: tournament.status || "open",
    entry_fee: tournament.entryFee || "",

    season_month: parseInt(tournament.seasonMonth),
    season_year: parseInt(tournament.seasonYear),

    champion_prize: tournament.championPrize || "",
    vice_prize: tournament.vicePrize || "",
    third_prize: tournament.thirdPrize || "",

    players: tournament.players || [],
    results: tournament.results || {},

    finished: false,
    coins_generated: false,

    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  const { error } = await supabase.from("tournaments").insert([payload]);

  if (error) {
    console.error("Erro ao criar torneio:", error);
    return false;
  }

  return true;
}

export async function updateTournament(id, tournament) {
  const payload = {
    name: tournament.name,
    date: tournament.date,
    description: tournament.description || "",
    status: tournament.status || "open",

    season_month: parseInt(tournament.seasonMonth),
    season_year: parseInt(tournament.seasonYear),

    champion_prize: tournament.championPrize || "",
    vice_prize: tournament.vicePrize || "",
    third_prize: tournament.thirdPrize || "",

    players: tournament.players || [],
    results: tournament.results || {},

    finished: tournament.finished ?? false,

    updatedAt: Date.now(),
  };

  const { error } = await supabase
    .from("tournaments")
    .update(payload)
    .eq("id", id);

  if (error) {
    console.error("Erro ao atualizar torneio:", error);
    return false;
  }

  return true;
}

export async function deleteTournament(id) {
  const { error } = await supabase.from("tournaments").delete().eq("id", id);

  if (error) {
    console.error("Erro ao deletar torneio:", error);
    return false;
  }

  return true;
}

// ======================================
// GERAR COINS DE UM TORNEIO FINALIZADO
// ======================================
export async function generateCoinsForTournament({
  tournamentId,
  seasonId,
  organizerId,
}) {
  const { data: existentes } = await supabase
    .from("coin_transactions")
    .select("id")
    .eq("tournament_id", tournamentId)
    .eq("type", "tournament_reward");

  if (existentes && existentes.length > 0) {
    console.log("Coins já geradas.");
    return;
  }

  const { data: resultados, error } = await supabase
    .from("results")
    .select(
      `
      player_id,
      position,
      players (
        id,
        guild
      )
    `,
    )
    .eq("tournament_id", tournamentId);

  if (error) {
    console.error(error);
    return;
  }

  if (!resultados || resultados.length === 0) return;

  function pontosPorPosicao(posicao) {
    if (posicao === 1) return 5;
    if (posicao === 2) return 4;
    if (posicao === 3 || posicao === 4) return 3;
    if (posicao >= 5 && posicao <= 8) return 2;
    return 0;
  }

  const contadorGuild = {};

  resultados.forEach((r) => {
    const guild = r.players?.guild || "Sem Guild";
    if (!contadorGuild[guild]) contadorGuild[guild] = 0;
    contadorGuild[guild]++;
  });

  const transacoes = resultados.map((r) => {
    const guild = r.players?.guild || "Sem Guild";
    const bonusGuild = contadorGuild[guild] >= 5 ? 1 : 0;

    const participacao = 1;
    const colocacao = pontosPorPosicao(r.position);

    return {
      organizer_id: organizerId || null,
      season_id: seasonId || null,
      player_id: r.player_id,
      tournament_id: tournamentId,
      type: "tournament_reward",
      description: "Recompensa por torneio",
      amount: participacao + colocacao + bonusGuild,
    };
  });

  await supabase.from("coin_transactions").insert(transacoes);
}
