// src/components/tournament/Top8Section.jsx

export default function Top8Section({ players, top8, setTop8 }) {

  function togglePlayer(player) {
    if (top8.includes(player)) {
      setTop8(top8.filter(p => p !== player))
    } else {
      if (top8.length < 8) {
        setTop8([...top8, player])
      }
    }
  }

  return (
    <div className="section">
      <h3>Top 8</h3>

      {players.map((p, i) => (
        <div key={i}>
          <label>
            <input
              type="checkbox"
              checked={top8.includes(p)}
              onChange={() => togglePlayer(p)}
            />
            {p.nick}
          </label>
        </div>
      ))}
    </div>
  )
}