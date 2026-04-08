export default function StatCard({ title, value, icon, color = "#2563eb", sub }) {
    return (
      <div className="card" style={{ borderTop: `4px solid ${color}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 6 }}>{title}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color }}>{value}</div>
            {sub && <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>{sub}</div>}
          </div>
          <span style={{ fontSize: 28 }}>{icon}</span>
        </div>
      </div>
    );
  }