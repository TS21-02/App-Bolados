// src/components/tournament/PodiumSection.jsx

export default function PodiumSection({ champion, second, third }) {

  return (
    <div className="section">
      <h3>Pódio</h3>

      <p>🥇 {champion?.nick || "-"}</p>
      <p>🥈 {second?.nick || "-"}</p>
      <p>🥉 {third?.nick || "-"}</p>
    </div>
  )
}