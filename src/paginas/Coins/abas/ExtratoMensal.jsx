import { useEffect, useState } from "react";
import { supabase } from "../../../banco/supabaseClient";

export default function ExtratoMensal({ seasonId }) {
  const [transacoes, setTransacoes] = useState([]);
  const [filtroNick, setFiltroNick] = useState("");

  useEffect(() => {
    if (seasonId) buscarExtrato();
  }, [seasonId]);

  async function buscarExtrato() {
    const { data } = await supabase
      .from("coin_transactions")
      .select("*, players(nick)")
      .eq("season_id", seasonId)
      .order("created_at", { ascending: false });

    if (data) setTransacoes(data);
  }

  function formatarDescricao(t) {
    if (t.type === "tournament_reward") {
      if (t.placement === 1) return `🥇 Campeão`;
      if (t.placement === 2) return `🥈 Vice`;
      if (t.placement === 3) return `🥉 Top 4`;
      if (t.placement === 4) return `🎖 Top 8`;
      return `Participação`;
    }

    if (t.type === "guild_bonus") {
      return "Bônus Guild (5+ membros)";
    }

    if (t.type === "redemption") {
      return `Resgate`;
    }

    if (t.type === "season_transfer_in") {
      return `Transferência recebida`;
    }

    if (t.type === "season_transfer_out") {
      return `Transferência enviada`;
    }

    return t.description || t.type;
  }

  const filtradas = transacoes.filter((t) =>
    t.players?.nick?.toLowerCase().includes(filtroNick.toLowerCase())
  );

  return (
    <div>
      <h3>Extrato da Season</h3>

      <input
        type="text"
        placeholder="Buscar por nick..."
        value={filtroNick}
        onChange={(e) => setFiltroNick(e.target.value)}
        style={{ marginBottom: 20 }}
      />

      {filtradas.map((t) => (
        <div
          key={t.id}
          style={{
            border: "1px solid #ccc",
            padding: 10,
            marginBottom: 8,
            borderRadius: 8,
          }}
        >
          <strong>{t.players?.nick}</strong>

          <div>{formatarDescricao(t)}</div>

          <div
            style={{
              color: t.amount > 0 ? "green" : "red",
              fontWeight: "bold",
            }}
          >
            {t.amount > 0 ? `+${t.amount}` : t.amount} coins
          </div>

          <small>
            {new Date(t.created_at).toLocaleDateString()}{" "}
            {new Date(t.created_at).toLocaleTimeString()}
          </small>
        </div>
      ))}
    </div>
  );
}