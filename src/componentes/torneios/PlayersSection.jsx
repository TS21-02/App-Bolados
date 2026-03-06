// src/components/tournament/PlayersSection.jsx

export default function PlayersSection({ players, setPlayers }) {

  function removePlayer(index) {
    const updated = [...players]
    updated.splice(index, 1)
    setPlayers(updated)
  }

  return (
    <div className="section">
      <h3>Inscritos</h3>

      {players.map((p, i) => (
        <div key={i} className="player-row">
          <span>{p.nick}</span>
          <button onClick={() => removePlayer(i)}>Remover</button>
        </div>
      ))}
    </div>
  )
}