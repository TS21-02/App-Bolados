import React, { useEffect, useState } from "react";
import { getPlayers } from "../../../services/playersService";
import { addTournament } from "../../../services/tournamentsService";
import "./NovoTorneio.css";

export default function NovoTorneio() {
  const [players, setPlayers] = useState([]);
  const [busca, setBusca] = useState("");
  const [mostrarDropdown, setMostrarDropdown] = useState(false);
  const [selecionados, setSelecionados] = useState([]);

  const [form, setForm] = useState({
    name: "",
    date: "",
    month: "",
    year: "",
    description: "",
    entryFee: "",
    prizes: {
      champion: "",
      vice: "",
      third: ""
    }
  });

  useEffect(() => {
    async function loadPlayers() {
      const data = await getPlayers();
      setPlayers(data || []);
    }
    loadPlayers();
  }, []);

  // =========================
  // Formatação moeda BR
  // =========================
  function formatCurrency(value) {
    const onlyNumbers = value.replace(/\D/g, "");
    const number = (Number(onlyNumbers) / 100).toFixed(2);
    return number
      .replace(".", ",")
      .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function handleMoneyChange(e, field, prizeKey = null) {
    const formatted = formatCurrency(e.target.value);

    if (prizeKey) {
      setForm(prev => ({
        ...prev,
        prizes: {
          ...prev.prizes,
          [prizeKey]: formatted
        }
      }));
    } else {
      setForm(prev => ({
        ...prev,
        [field]: formatted
      }));
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  // =========================
  // Jogadores
  // =========================
  function adicionarJogador(player) {
    if (selecionados.find(p => p.id === player.id)) return;
    setSelecionados(prev => [...prev, player]);
    setBusca("");
    setMostrarDropdown(false);
  }

  function removerJogador(id) {
    setSelecionados(prev => prev.filter(p => p.id !== id));
  }

  // =========================
  // Submit
  // =========================
  async function handleSubmit(e) {
    e.preventDefault();

    const novo = {
      name: form.name,
      date: form.date,
      seasonMonth: form.month,
      seasonYear: form.year,
      description: form.description,
      entryFee: form.entryFee,
      prizes: form.prizes,
      status: "Em Breve",
      players: selecionados.map(p => p.id),
      results: {
        top8: [],
        top4: [],
        top2: [],
        champion: null,
        thirdPlace: null
      }
    };
    
    await addTournament(novo);
    alert("Torneio criado com sucesso!");
  }

  const filtrados = players.filter(p =>
    `${p.guild} ${p.nick}`
      .toLowerCase()
      .includes(busca.toLowerCase())
  );

  return (
    <form onSubmit={handleSubmit} className="novoTorneioContainer">

      {/* ================== CARD INFORMAÇÕES ================== */}
      <div className="cardSecao">
        <div className="gridInfos">

          <input
            className="inputPadrao"
            type="text"
            name="name"
            placeholder="Nome do torneio"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            className="inputPadrao"
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            required
          />

          <select
            className="inputPadrao"
            name="month"
            value={form.month}
            onChange={handleChange}
            required
          >
            <option value="">Mês</option>
            <option value="01">Janeiro</option>
            <option value="02">Fevereiro</option>
            <option value="03">Março</option>
            <option value="04">Abril</option>
            <option value="05">Maio</option>
            <option value="06">Junho</option>
            <option value="07">Julho</option>
            <option value="08">Agosto</option>
            <option value="09">Setembro</option>
            <option value="10">Outubro</option>
            <option value="11">Novembro</option>
            <option value="12">Dezembro</option>
          </select>

          <select
            className="inputPadrao"
            name="year"
            value={form.year}
            onChange={handleChange}
            required
          >
            <option value="">Ano</option>
            <option value="2026">2026</option>
            <option value="2027">2027</option>
            <option value="2028">2028</option>
            <option value="2029">2029</option>
            <option value="2030">2030</option>
          </select>

          <input
            className="inputPadrao"
            placeholder="Valor da inscrição"
            value={form.entryFee}
            onChange={(e) => handleMoneyChange(e, "entryFee")}
          />

        </div>

        {/* Prêmios */}
        <div className="gridInfos">
          <input
            className="inputPadrao"
            placeholder="Prêmio Campeão"
            value={form.prizes.champion}
            onChange={(e) => handleMoneyChange(e, null, "champion")}
          />

          <input
            className="inputPadrao"
            placeholder="Prêmio Vice"
            value={form.prizes.vice}
            onChange={(e) => handleMoneyChange(e, null, "vice")}
          />

          <input
            className="inputPadrao"
            placeholder="Prêmio Terceiro"
            value={form.prizes.third}
            onChange={(e) => handleMoneyChange(e, null, "third")}
          />
        </div>

        <textarea
          className="inputPadrao"
          name="description"
          placeholder="Regras e descrição"
          value={form.description}
          onChange={handleChange}
        />
      </div>

      {/* ================== CARD JOGADORES ================== */}
      <div className="cardSecao">
        <div className="rotuloSecao">Adicionar Jogadores</div>

        <div className="campoBuscaWrapper">
          <input
            className="inputPadrao"
            type="text"
            placeholder="Buscar por guild ou nick..."
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value);
              setMostrarDropdown(true);
            }}
            onFocus={() => setMostrarDropdown(true)}
          />

          {mostrarDropdown && busca && (
            <div className="dropdownBusca">
              {filtrados.map(player => (
                <div
                  key={player.id}
                  className="itemBusca"
                  onClick={() => adicionarJogador(player)}
                >
                  {player.guild} • {player.nick}
                  <div className="guildBusca">
                    ID: {player.id.slice(0, 6)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="listaSelecionados">
          {selecionados.map(player => (
            <div key={player.id} className="chipJogador">
              {player.guild} • {player.nick}
              <span onClick={() => removerJogador(player.id)}>×</span>
            </div>
          ))}
        </div>
      </div>

      <button type="submit" className="buttonSalvar">
        Criar Torneio
      </button>

    </form>
  );
}