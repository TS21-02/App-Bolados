import { useEffect, useState, useRef } from "react";
import { supabase } from "../../../banco/supabaseClient";
import "../Coins.css";
import "./Ranking.css";
import { carregarCoinsSeason } from "../../../services/carregarCoinsSeason";

export default function Ranking({ seasonId }) {

  const [ranking, setRanking] = useState([]);
  const cacheRef = useRef({});


  async function buscarRanking() {

    if (!seasonId) return;

    // cache por temporada
    if (cacheRef.current[seasonId]) {
      setRanking(cacheRef.current[seasonId]);
      return;
    }

    const lista = await carregarCoinsSeason(seasonId);

    if (!lista) return;

    const ordenado = [...lista].sort((a, b) => {

      if (b.total !== a.total) return b.total - a.total;
      if (b.gold !== a.gold) return b.gold - a.gold;
      if (b.silver !== a.silver) return b.silver - a.silver;
      if (b.bronze !== a.bronze) return b.bronze - a.bronze;

      return a.nick.localeCompare(b.nick);

    });

    cacheRef.current[seasonId] = ordenado;

    setRanking(ordenado);
  }


  useEffect(() => {

    if (!seasonId) return;

    buscarRanking();

    // realtime leaderboard
    const canal = supabase
      .channel("coins-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "coin_transactions",
        },
        () => {
          cacheRef.current[seasonId] = null;
          buscarRanking();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canal);
    };

  }, [seasonId]);


  return (
    <div className="pagina">

      <div className="card">

        <h2 className="tituloPagina">
          Ranking da Temporada
        </h2>

        {ranking.length === 0 && (
          <div className="miniInfo">
            Nenhuma movimentação registrada ainda.
          </div>
        )}

        {ranking.length > 0 && (

          <table className="tabelaCoins">

            <thead>
              <tr>
                <th>#</th>
                <th>Jogador</th>
                <th>Medalhas</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>

              {ranking.map((player, index) => {

                let classePosicao = "";

                if (index === 0) classePosicao = "ouro";
                else if (index === 1) classePosicao = "prata";
                else if (index === 2) classePosicao = "bronze";

                return (

                  <tr key={player.id}>

                    <td>
                      <span className={`posicaoTop ${classePosicao}`}>
                        #{index + 1}
                      </span>
                    </td>

                    <td>
                      {player.nick}
                    </td>

                    <td>
                      <span className="medalhas">
                        🥇 {player.gold} | 🥈 {player.silver} | 🥉 {player.bronze}
                      </span>
                    </td>

                    <td>
                      <span className="badgeCoins">
                        {player.total} coins
                      </span>
                    </td>

                  </tr>

                );

              })}

            </tbody>

          </table>

        )}

      </div>

    </div>
  );
}