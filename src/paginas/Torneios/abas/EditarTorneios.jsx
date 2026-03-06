import React, { useEffect, useMemo, useState } from "react";
import "./EditarTorneios.css";
import { useRef } from "react"
import html2canvas from "html2canvas";
import confetti from "canvas-confetti";
import { supabase } from "../../../banco/supabaseClient";

import {
  getTournaments,
  deleteTournament,
  getTournamentWithPlayers,
  updateTournament
} from "../../../services/tournamentsService";

import { getPlayers } from "../../../services/playersService";

//=============== Geração de Coins ==================

async function gerarCoinsSeNecessario(torneio) {
  console.log("Gerar Coins foi chamada, verificando torneio:", torneio);
  if (!torneio) return;

  // 🔒 Proteção contra duplicação
  const { data: existentes } = await supabase
    .from("coin_transactions")
    .select("id")
    .eq("tournament_id", torneio.id)
    .eq("type", "tournament_reward")
    .limit(1);

  if (existentes && existentes.length > 0) {
    console.log("Coins já geradas.");
    return;
  }

  const results = torneio.results || {};
  const bracket8 = results.bracket8 || [];
  const bracket4 = results.bracket4 || [];
  const bracket2 = results.bracket2 || [];
  const champion = results.champion;

  const players = torneio.players || [];

  const transacoes = [];

  players.forEach((player) => {
    const nick = player.nick;

    let amount = 1; // participação base
    let placement = 0; // padrão participação

    if (champion === nick) {
      amount = 5;
      placement = 1;
    } else if (bracket2.includes(nick)) {
      amount = 4;
      placement = 2;
    } else if (bracket4.includes(nick)) {
      amount = 3;
      placement = 3;
    } else if (bracket8.includes(nick)) {
      amount = 2;
      placement = 4;
    }

    // 🔹 Recompensa principal
    transacoes.push({
      organizer_id: torneio.organizer_id,
      season_id: torneio.season_id,
      player_id: player.id,
      tournament_id: torneio.id,
      type: "tournament_reward",
      placement,
      description: `Recompensa - ${torneio.name}`,
      amount,
    });
  });

  // 🔥 BÔNUS DE GUILD (se 5 ou mais membros no torneio)
  const guildMap = {};

  players.forEach((p) => {
    if (!p.guild) return;
    if (!guildMap[p.guild]) guildMap[p.guild] = [];
    guildMap[p.guild].push(p);
  });

  Object.values(guildMap).forEach((membros) => {
    if (membros.length >= 5) {
      membros.forEach((player) => {
        transacoes.push({
          organizer_id: torneio.organizer_id,
          season_id: torneio.season_id,
          player_id: player.id,
          tournament_id: torneio.id,
          type: "guild_bonus",
          placement: null,
          description: `Bônus Guild (5+ membros) - ${torneio.name}`,
          amount: 1,
        });
      });
    }
  });

  if (transacoes.length > 0) {
    const { error } = await supabase
      .from("coin_transactions")
      .insert(transacoes);

    if (error) {
      console.error("Erro ao gerar coins:", error);
    } else {
      console.log("Coins geradas com sucesso.");
    }
  }
}
//==================== NORMALIZAÇÃO DE STRINGS PARA BUSCA =========================

function norm(v) {
  return String(v || "").trim().toLowerCase();
}

export default function EditarTorneios() {
  const [torneios, setTorneios] = useState([]);
  const [players, setPlayers] = useState([]);
  const [modo, setModo] = useState("classificar");

  const [busca, setBusca] = useState("");
  const [editando, setEditando] = useState(null);

  const [buscaQuartas, setBuscaQuartas] = useState("");

  const [bracket8, setBracket8] = useState(Array(8).fill(null));
  const [bracket4, setBracket4] = useState(Array(4).fill(null));
  const [bracket2, setBracket2] = useState(Array(2).fill(null));
  const [champion, setChampion] = useState(null);
  const [thirdPlace, setThirdPlace] = useState(null);

  const [slotSelecionando, setSlotSelecionando] = useState(null);
  const [slotSemiSelecionando, setSlotSemiSelecionando] = useState(null);
  const [modalSemiAcao, setModalSemiAcao] = useState(null);
 
  const areaRef = useRef(null)
  
  const load = async () => {
    const ts = await getTournaments();
    const ps = await getPlayers();
    setTorneios(ts || []);
    setPlayers(ps || []);
  };

 // Carrega os torneios e jogadores ao montar o componente
  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (modo === "podio" && champion) {
      confetti({
        particleCount: 180,
        spread: 90,
        origin: { y: 0.6 }
      });
    }
  }, [modo, champion]);

  const viceCampeao =
    bracket2.length === 2 && champion
      ? bracket2.find(n => n !== champion)
      : null;

  const torneiosFiltrados = useMemo(() => {
    const q = norm(busca);
    if (!q) return torneios;

    return torneios.filter(t =>
      `${t.name} ${t.season}`.toLowerCase().includes(q)
    );
  }, [torneios, busca]);

  async function iniciarEdicao(t) {
    const completo = await getTournamentWithPlayers(t.id);

    setEditando(completo);

    const r = completo.results || {};

    setBracket8(r.bracket8 || Array(8).fill(null));
    setBracket4(r.bracket4 || Array(4).fill(null));
    setBracket2(r.bracket2 || Array(2).fill(null));
    setChampion(r.champion || null);
    setThirdPlace(r.thirdPlace || null);
  }

  function cancelarEdicao() {
    setEditando(null);
    setChampion(null);
    setThirdPlace(null);
  }

//==================== SALVAR ALTERAÇÕES =========================
 async function salvarAlteracoes() {
  if (!editando) return;

 const novoStatus = editando.status;

const dadosParaSalvar = {
  status: novoStatus,
  results: {
    bracket8,
    bracket4,
    bracket2,
    champion,
    thirdPlace
  }
};

await updateTournament(editando.id, dadosParaSalvar);

  if (novoStatus === "finished") {
    const torneioAtualizado = {
      ...editando,
      status: novoStatus,
      results: {
        bracket8,
        bracket4,
        bracket2,
        champion,
        thirdPlace
      }
    };

    await gerarCoinsSeNecessario(torneioAtualizado);
  }

  await load();
  cancelarEdicao();
}

//==================== EXCLUIR TORNEIO =========================
  async function excluirTorneio(t) {
    if (!window.confirm("Excluir este torneio?")) return;
    await deleteTournament(t.id);
    await load();
  }

//==================== CLASSIFICAÇÃO PARA QUARTAS E MANIPULAÇÃO DO BRACKET =========================
  function nomeExibicao(nick) {
    if (!nick) return "";
    const p = editando.players.find(pl => pl.nick === nick);
    if (!p) return nick;
    return `${p.guild} • ${p.nick}`;
  }

  function classificarParaQuartas(nick) {
    const existe = bracket8.includes(nick);

    if (existe) {
      const novo = bracket8.map(n => (n === nick ? null : n));
      setBracket8(novo);
      return;
    }

    const indexLivre = bracket8.findIndex(n => n === null);
    if (indexLivre === -1) return;

    const novo = [...bracket8];
    novo[indexLivre] = nick;
    setBracket8(novo);
  }

  function handleHold8(index) {
    // Handle holding on bracket8 slot
  }

  function selecionarParaSlot(nick) {
    if (slotSelecionando === null) return;
    const novo = [...bracket8];
    novo[slotSelecionando] = nick;
    setBracket8(novo);
    setSlotSelecionando(null);
  }

  const top8 = bracket8.filter(Boolean);

  if (editando && editando.status === "finished" && !editando._editandoLocalmente) {
    return (
      <div className="pagina">
        <h2 className="tituloPagina">Torneio Finalizado</h2>
        <div className="card">
          Este torneio está finalizado e não pode mais ser editado.
        </div>
        <button className="btnSecundario" onClick={cancelarEdicao}>
          Voltar
        </button>
      </div>
    );
  }

//==================== BOTÃO DE EDIÇÃO DE STATUS =========================
function traduzStatus(status) {
    if (status === "draft") return "Em Breve";
    if (status === "ongoing") return "Em Andamento";
    if (status === "finished") return "Finalizado";
    return status;
}


function textoBotaoStatus(status) {
  if (status === "draft") return "Iniciar";
  if (status === "ongoing") return "Finalizar";
  return "";
}


const handleClickStatus = () => {
  if (!editando) return;

  let novoStatus = "";

  if (editando.status === "draft") {
    novoStatus = "ongoing";
  } else if (editando.status === "ongoing") {
    novoStatus = "finished";
  } else {
    alert("Torneio já está finalizado.");
    return;
  }

  const confirmar = window.confirm(
    `Deseja mudar o status para "${traduzStatus(novoStatus)}"?`
  );

  if (!confirmar) return;

  setEditando(prev => ({
    ...prev,
    status: novoStatus,
    _editandoLocalmente: true
  }));
};


//==================== BOTÃO DE EXPORTAÇÃO DO PÓDIO =========================
  const exportarPNG = async () => {
  if (!areaRef.current) return

  const canvas = await html2canvas(areaRef.current, {
    backgroundColor: null,
    scale: 2,
    ignoreElements: (el) => el.classList.contains("naoExportar")
  })

  const link = document.createElement("a")
  link.download = `Pódio ${editando.name}.png`
  link.href = canvas.toDataURL("image/png")
  link.click()
}

if (!torneios) {
  return <div>Selecione um torneio</div>;
}
//==================== RETORNO =========================
// Renderiza a lista de torneios ou a interface de edição dependendo do estado
  return (
    <div className="pagina">
      {!editando && (
        <div className="card">
          <input
            className="inputBusca"
            placeholder="Pesquisar..."
            value={busca}
            onChange={e => setBusca(e.target.value)}
          />

          <div className="lista">
            {torneiosFiltrados.map(t => (
              <div key={t.id} className="linhaJogador">
                <div className="textoJogador">
                  <span className="nick">{t.name}</span>
                  <div className="miniInfo">{t.season}</div>
                </div>

                <div className="acoesLinha">
                  <button
                    className="btnMini"
                    onClick={() => iniciarEdicao(t)}
                  >
                    Editar
                  </button>
                  <button
                    className="btnMiniDanger"
                    onClick={() => excluirTorneio(t)}
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

{editando && (
  <>
    <div className="headerEdicao">
      <h2 className="tituloPagina">
        {editando.name}
      </h2>
         
      <div
        className={`statusBadge ${editando.status}`}
        onClick={handleClickStatus}
        style={{ cursor: "pointer" }}
     >
      <strong>
        {traduzStatus(editando.status)}</strong>
    </div>
      </div>

    <div className="subAbas">
              <button
                className={modo === "classificar" ? "aba ativa" : "aba"}
                onClick={() => setModo("classificar")}
              >
                Classificar Quartas de Final
              </button>

              <button
                className={modo === "bracket" ? "aba ativa" : "aba"}
                onClick={() => setModo("bracket")}
                disabled={bracket8.filter(Boolean).length < 8}
              >
                Bracket
              </button>

              <button
                className={`aba central ${modo === "podio" ? "ativa" : ""}`}
                onClick={() => setModo("podio")}
                disabled={!champion}
              >
                🏆 Pódio
              </button>
            </div>

            {modo === "classificar" && (
              <>
                <div className="miniInfo">
                  Quartas ({bracket8.filter(Boolean).length}/8)
                </div>

                <input
                  className="inputBusca"
                  placeholder="Buscar jogador..."
                  value={buscaQuartas}
                  onChange={e => setBuscaQuartas(e.target.value)} />

                <div className="lista">
                  {(editando.players || [])
                    .filter(p => norm(p.nick).includes(norm(buscaQuartas))
                    )
                    .map(p => (
                      <div key={p.nick} 
                      className={`linhaJogador ${
                        bracket8.includes(p.nick) ? "selecionado" : ""
                      }`}>
                        <div className="textoJogador">
                          <span className="guilda">{p.guild}</span>
                          <span className="sep"> • </span>
                          <span className="nick">{p.nick}</span>
                        </div>

                        <div className="acoesLinha">
                          <button
                            className={bracket8.includes(p.nick)
                              ? "btnMiniDanger"
                              : "btnMini"}
                            onClick={() => classificarParaQuartas(p.nick)}
                          >
                            {bracket8.includes(p.nick)
                              ? "Remover"
                              : "Classificar"}
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </>
            )}


            {/*Aba Bracket*/}

            {modo === "bracket" && (
              <div className="bracketLimpo">

                {/* QUARTAS DE FINAL */}
                <div className="fase">
                  <h3>Quartas de Final</h3>

                  {[0, 1, 2, 3].map((col) => {
                    const i1 = col * 2;
                    const i2 = col * 2 + 1;

                    return (
                      <div key={col} className="duelo">

                        <div
                          className="cardBracket pequeno"
                          onClick={() => setSlotSelecionando(i1)}
                          onMouseDown={() => {
                            const nick = bracket8[i1];
                            if (!nick) return;

                            const timeoutId = setTimeout(() => {
                              const novo8 = [...bracket8];
                              novo8[i1] = null;
                              setBracket8(novo8);

                              // limpa semi
                              const novo4 = bracket4.map(n => n === nick ? null : n
                              );
                              setBracket4(novo4);

                              // limpa final
                              const novo2 = bracket2.map(n => n === nick ? null : n
                              );
                              setBracket2(novo2);

                              if (champion === nick) setChampion(null);
                              if (thirdPlace === nick) setThirdPlace(null);
                            }, 600);
                          } }
                          onTouchStart={() => handleHold8(i1)}
                        >
                          {nomeExibicao(bracket8[i1])}
                        </div>

                        <div className="versus">X</div>

                        <div
                          className="cardBracket pequeno"
                          onClick={() => setSlotSelecionando(i2)}
                          onMouseDown={() => handleHold8(i2)}
                          onTouchStart={() => handleHold8(i2)}
                        >
                          {nomeExibicao(bracket8[i2])}
                        </div>

                      </div>
                    );
                  })}
                </div>

                {/* SEMI FINAL */}
                <div className="fase">
                  <h3>Semi Final</h3>

                  {[0, 1].map((col) => {
                    const i1 = col * 2;
                    const i2 = col * 2 + 1;

                    const nick1 = bracket4[i1];
                    const nick2 = bracket4[i2];

                    return (
                      <div key={col} className="duelo">

                        {/* CARD 1 */}
                        <div
                          className="cardBracket medio"
                          onClick={() => {
                            if (!nick1) {
                              setSlotSemiSelecionando(i1);
                            }
                          } }
                          onMouseDown={() => {
                            if (nick1) {
                              setModalSemiAcao({ nick: nick1, index: i1 });
                            }
                          } }
                        >
                          {nomeExibicao(nick1)}
                        </div>

                        {/* X NO MEIO */}
                        <div className="versus">X</div>

                        {/* CARD 2 */}
                        <div
                          className="cardBracket medio"
                          onClick={() => {
                            if (!nick2) {
                              setSlotSemiSelecionando(i2);
                            }
                          } }
                          onMouseDown={() => {
                            if (nick2) {
                              setModalSemiAcao({ nick: nick2, index: i2 });
                            }
                          } }
                        >
                          {nomeExibicao(nick2)}
                        </div>

                      </div>
                    );
                  })}
                </div>

                {/* FINAL */}
                <div className="fase">
                  <h3>Final</h3>

                  <div className="duelo">

                    {/* FINALISTA 1 */}
                    <div
                      className="cardBracket grande"
                      onMouseDown={() => {
                        const nick = bracket2[0];
                        if (!nick) return;

                        const vencedor = nick;
                        const vice = bracket2[1];

                        setChampion(vencedor);
                      } }
                    >
                      {nomeExibicao(bracket2[0])}
                    </div>

                    {/* X CENTRAL */}
                    <div className="versus">X</div>

                    {/* FINALISTA 2 */}
                    <div
                      className="cardBracket grande"
                      onMouseDown={() => {
                        const nick = bracket2[1];
                        if (!nick) return;

                        const vencedor = nick;
                        const vice = bracket2[0];

                        setChampion(vencedor);
                      } }
                    >
                      {nomeExibicao(bracket2[1])}
                    </div>

                  </div>
                </div>

                {/* CAMPEÃO */}
                <div className="fase">
                  <h3>Campeão</h3>

                  <div className={`cardBracket campeao ${champion ? "animado" : ""}`}>
                    🏆 {nomeExibicao(champion)}
                  </div>
                </div>

              </div>
            )}

            {slotSelecionando !== null && (
              <div className="overlay">
                <div className="modalCentral">
                  <h3>Selecionar Jogador</h3>

                  <div className="listaModal">
                    {top8
                      .filter(n => !bracket8.includes(n))
                      .map(nick => (
                        <div
                          key={nick}
                          className="opcaoModal"
                          onClick={() => selecionarParaSlot(nick)}
                        >
                          {nomeExibicao(nick)}
                        </div>
                      ))}
                  </div>

                  <button
                    className="btnSecundario"
                    onClick={() => setSlotSelecionando(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            {slotSemiSelecionando !== null && (
              <div className="overlay">
                <div className="modalCentral">
                  <h3>Selecionar Jogador</h3>

                  <div className="listaModal">
                    {bracket8
                      .filter(n => {
                        // já está na semi
                        if (bracket4.includes(n)) return false;

                        // descobrir se já existe alguém do mesmo confronto das quartas
                        const indexQuartas = bracket8.indexOf(n);
                        const duelo = Math.floor(indexQuartas / 2);
                        const inicioDuelo = duelo * 2;

                        const jogador1 = bracket8[inicioDuelo];
                        const jogador2 = bracket8[inicioDuelo + 1];

                        // se algum deles já está na semi, bloqueia o outro
                        if (bracket4.includes(jogador1) || bracket4.includes(jogador2)) {
                          return false;
                        }

                        return true;
                      })
                      .map(nick => (
                        <div
                          key={nick}
                          className="opcaoModal"
                          onClick={() => {
                            const novo = [...bracket4];
                            novo[slotSemiSelecionando] = nick;
                            setBracket4(novo);
                            setSlotSemiSelecionando(null);
                          } }
                        >
                          {nomeExibicao(nick)}
                        </div>
                      ))}
                  </div>

                  <button
                    className="btnSecundario"
                    onClick={() => setSlotSemiSelecionando(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            {modalSemiAcao && (
              <div className="overlay">
                <div className="modalCentral">
                  <h3>{nomeExibicao(modalSemiAcao.nick)}</h3>

                  <div
                    className="opcaoModal"
                    onClick={() => {
                      const destino = Math.floor(modalSemiAcao.index / 2);
                      const novo = [...bracket2];
                      novo[destino] = modalSemiAcao.nick;
                      setBracket2(novo);
                      setModalSemiAcao(null);
                    } }
                  >
                    🎯 Finalista
                  </div>

                  <div
                    className="opcaoModal"
                    onClick={() => {
                      setThirdPlace(modalSemiAcao.nick);
                      setModalSemiAcao(null);
                    } }
                  >
                    🥉 Terceiro
                  </div>

                  <button
                    className="btnSecundario"
                    onClick={() => setModalSemiAcao(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            {/* Exibição do pódio após finalizar o torneio */}

            <div ref={areaRef}>
              {modo === "podio" && (
                <div className="podio" id="bannerPodio">

                  <div className="molduraInterna">

                    <img
                      src="/logo-bolados.png"
                      alt="Bolados"
                      className="logoBanner" />

                    <h2 className="tituloBanner">
                      {editando.name}
                    </h2>

                    <h4 className="temporadaBanner">
                      {editando.season}
                    </h4>

                    <div className="podioContainer">

                      {/* CAMPEÃO */}
                      <div className="linhaPodio centro">
                        <div className="cardPodio ouro">
                          <div className="medalha">🥇</div>
                          <div className="nomePodio">
                            {nomeExibicao(champion)}
                          </div>
                        </div>
                      </div>

                      {/* SEGUNDO E TERCEIRO */}
                      <div className="linhaPodio">
                        <div className="cardPodio prata">
                          <div className="medalha">🥈</div>
                          <div className="nomePodio">
                            {nomeExibicao(viceCampeao)}
                          </div>
                        </div>

                        <div className="cardPodio bronze">
                          <div className="medalha">🥉</div>
                          <div className="nomePodio">
                            {nomeExibicao(thirdPlace)}
                          </div>
                        </div>
                      </div>

                    </div>

                    <div className="marcaDagua">
                      Bolado's TCG
                    </div>

                  </div>

                  <button className="btnPrimario naoExportar" onClick={exportarPNG}>
                    Baixar PNG
                  </button>

                </div>
              )}
            </div>

            {/* Ações de salvar/cancelar */}

            <div className="acoes">
              <button
                className="btnSecundario"
                onClick={salvarAlteracoes}
              >
                Salvar Alterações
              </button>

              <button
                className="btnSecundario"
                onClick={cancelarEdicao}
              >
                Cancelar
              </button>
            </div>

            </>
          )}
        </div>
      )
}
