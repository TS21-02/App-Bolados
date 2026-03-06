import { useEffect, useState } from "react";
import { getTournaments } from "../../../services/tournamentsService";
import { getPlayers } from "../../../services/playersService";
import "./historico.css";

export default function Historico() {
  const [torneios, setTorneios] = useState([]);
  const [players, setPlayers] = useState([]);
  const [aberto, setAberto] = useState(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const ts = await getTournaments();
    const ps = await getPlayers();

    setTorneios(ts || []);
    setPlayers(ps || []);
  }

  function nomeExibicao(idOuNick) {
  const p = players.find(
    (pl) => pl.id === idOuNick || pl.nick === idOuNick
  );

  if (!p) return idOuNick || "";
  return `${p.guild} • ${p.nick}`;
}

  return (
    <div className="historicoContainer">
      {torneios
        .filter((t) => t.status === "finished")
        .map((t) => {
          const bracket8 = t.results?.bracket8 || [];
          const bracket4 = t.results?.bracket4 || [];
          const bracket2 = t.results?.bracket2 || [];
          const thirdPlace = t.results?.thirdPlace || null;
          const champion = t.results?.champion || null;

          const vice =
            bracket2.find((id) => id !== champion) || null;

          return (
            <div
              key={t.id}
              className="cardHistorico"
              onClick={() =>
                setAberto(aberto === t.id ? null : t.id)
              }
            >
              <div className="topoHistorico">
                <div className="nomeHistorico">
                  {t.name}
                </div>

                <div className="dataHistorico">
                  {t.start_date
                    ? new Date(t.start_date).toLocaleDateString()
                    : ""}
                </div>
              </div>

              <div className="infoJogadores">
                👥 {bracket8.length} jogadores
              </div>

              {champion && (
                <div className="podioMini">
                  <div>
                    🥇 {nomeExibicao(champion)}
                  </div>
                  {vice && (
                    <div>
                      🥈 {nomeExibicao(vice)}
                    </div>
                  )}
                  {thirdPlace && (
                    <div>
                      🥉 {nomeExibicao(thirdPlace)}
                    </div>
                  )}
                </div>
              )}

            {aberto === t.id && (
              <div className="detalhesExpandido">
                <h4 className="tituloExpandido">Top 8</h4>
                <div className="listaExpandida">
                  {bracket8.map((id) => (
                    <div key={id}>
                      {nomeExibicao(id)}
                    </div>
                  ))}
                </div>

                <h4 className="tituloExpandido">Top 4</h4>
                <div className="listaExpandida">
                  {bracket4.map((id) => (
                    <div key={id}>
                      {nomeExibicao(id)}
                    </div>
                  ))}
                </div>

                <h4 className="tituloExpandido">Todos os Jogadores</h4>
                <div className="listaJogadores">
                  {players.map((p) => (
                    <div key={p.id}>{nomeExibicao(p.id)}</div>
                  ))}
                </div>
              </div>
            )}
            </div>
          );
        })}
    </div>
  );
}