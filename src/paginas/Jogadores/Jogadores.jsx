import React, { useEffect, useMemo, useState } from "react";
import "./Jogadores.css";

import { getPlayers, upsertPlayer, deletePlayer } from "../../services/playersService";

function norm(v) {
  return String(v || "").trim().toLowerCase();
}

function maskPhoneBR(value) {
  const digits = String(value || "").replace(/\D/g, "").slice(0, 11);

  // (XX)
  if (digits.length <= 2) return digits.length ? `(${digits}` : "";

  const ddd = digits.slice(0, 2);
  const rest = digits.slice(2);

  // (XX) XXXX
  if (rest.length <= 4) return `(${ddd}) ${rest}`;

  // (XX) XXXXX
  if (rest.length <= 5) return `(${ddd}) ${rest}`;

  // (XX) XXXXX-XXXX
  const part1 = rest.slice(0, 5);
  const part2 = rest.slice(5, 9);

  return `(${ddd}) ${part1}${part2 ? "-" + part2 : ""}`;
}

export default function Jogadores() {
  const [players, setPlayers] = useState([]);
  const [msg, setMsg] = useState("");

  // busca
  const [busca, setBusca] = useState("");

  // form
  const [nick, setNick] = useState("");
  const [nome, setNome] = useState("");
  const [guilda, setGuilda] = useState("");
  const [numero, setNumero] = useState("");

  // edição
  const [editNick, setEditNick] = useState(null);

  const refresh = async () => {
    const ps = await getPlayers();
    setPlayers(ps || []);
  };

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(""), 2500);
    return () => clearTimeout(t);
  }, [msg]);

  const limparForm = () => {
    setNick("");
    setNome("");
    setGuilda("");
    setNumero("");
    setEditNick(null);
  };

  const startEdit = (p) => {
    setEditNick(p.nick);

    setNick(p.nick || "");
    setNome(p.name || "");
    setGuilda(p.guild || "");
    setNumero(p.phone || "");
  };

  const salvar = async () => {
    const n = String(nick || "").trim();
    if (!n) {
      setMsg("Nick é obrigatório.");
      return;
    }

    // se está editando e mudou o nick: não deixa (pra não quebrar histórico)
    if (editNick && String(editNick) !== String(n)) {
      setMsg("Não pode mudar o Nick. Crie um novo jogador.");
      return;
    }

    await upsertPlayer({
      nick: n,
      name: String(nome || "").trim(),
      guild: String(guilda || "").trim(),
      phone: String(numero || "").trim(),
    });

    await refresh();
    limparForm();
    setMsg(editNick ? "Jogador atualizado!" : "Jogador cadastrado!");
  };

  const remover = async (nickToDelete) => {
    if (!confirm(`Remover o jogador "${nickToDelete}"?`)) return;

    await deletePlayer(nickToDelete);
    await refresh();

    // se estava editando esse mesmo jogador
    if (editNick === nickToDelete) limparForm();

    setMsg("Jogador removido!");
  };

  const playersFiltrados = useMemo(() => {
    const f = norm(busca);
    if (!f) return players;

    return (players || []).filter((p) => {
      const nick = norm(p.nick);
      const name = norm(p.name);
      const guild = norm(p.guild);
      const phone = norm(p.phone);

      return (
        nick.includes(f) ||
        name.includes(f) ||
        guild.includes(f) ||
        phone.includes(f)
      );
    });
  }, [players, busca]);

  return (
    <div className="pagina">
      <h2 className="tituloPagina">Jogadores</h2>
      <p className="textoAjuda">
        Cadastre e edite jogadores. Use o Nick sempre igual ao que aparece nos
        torneios.
      </p>

      {msg ? <div className="msg">{msg}</div> : null}

      {/* FORM */}
      <div className="card">
        <div className="cardTitulo">
          {editNick ? "Editar jogador" : "Novo jogador"}
        </div>

        <div className="formGrid">
          <div className="campo">
            <label>Nick:</label>
            <input
              value={nick}
              onChange={(e) => setNick(e.target.value)}
              placeholder="Ex: LeoSilva123"
              disabled={!!editNick}
            />
          </div>

          <div className="campo">
            <label>Nome:</label>
            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Leonardo Silva"
            />
          </div>

          <div className="campo">
            <label>Guilda:</label>
            <input
              value={guilda}
              onChange={(e) => setGuilda(e.target.value)}
              placeholder="Ex: BT; TGA (coloque a sigla da guilda)" 
            />
          </div>

          <div className="campo">
            <label>Número:</label>
            <input
              value={numero}
              onChange={(e) => setNumero(maskPhoneBR(e.target.value))}
              placeholder="(11) 99999-9999"
            />
          </div>
        </div>

        <div className="acoes">
          <button className="btnPrimario" onClick={salvar}>
            {editNick ? "Salvar edição" : "Cadastrar"}
          </button>

          {editNick ? (
            <button className="btnSecundario" onClick={limparForm}>
              Cancelar
            </button>
          ) : null}
        </div>
      </div>

      {/* BUSCA */}
      <div className="card">
        <div className="cardTitulo">Pesquisar</div>
        <input
          className="inputBusca"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por nick, nome, guilda ou número..."
        />
      </div>

      {/* LISTA */}
      <div className="card">
        <div className="cardTitulo">
          Lista de jogadores{" "}
          <span className="miniInfo">({playersFiltrados.length})</span>
        </div>

        {playersFiltrados.length === 0 ? (
          <div className="cardTexto">Nenhum jogador cadastrado.</div>
        ) : (
          <div className="lista">
            {playersFiltrados.map((p) => {
              const hasGuild = String(p.guild || "").trim().length > 0;

              return (
                <div className="linhaJogador" key={p.nick}>
                  <div className="textoJogador">
                    {hasGuild ? (
                      <>
                        <b className="guilda">{p.guild}</b>
                        <span className="sep"> • </span>
                        <span className="nick">{p.nick}</span>
                        {p.name ? <span> - {p.name}</span> : null}
                        {p.phone ? <span> - {p.phone}</span> : null}
                      </>
                    ) : (
                      <>
                        <span className="nick">{p.nick}</span>
                        {p.name ? <span> - {p.name}</span> : null}
                        {p.phone ? <span> - {p.phone}</span> : null}
                      </>
                    )}
                  </div>

                  <div className="acoesLinha">
                    <button
                      className="btnMini"
                      onClick={() => startEdit(p)}
                      title="Editar"
                    >
                      Editar
                    </button>

                    <button
                      className="btnMiniDanger"
                      onClick={() => remover(p.id)}
                      title="Remover"
                    >
                      Remover
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
