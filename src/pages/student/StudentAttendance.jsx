import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import { collection, query, where, getDocs } from "firebase/firestore";
import Sidebar from "../../components/Sidebar";

export default function StudentAttendance() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);

  useEffect(() => {
    getDocs(query(collection(db, "attendance"), where("studentId", "==", user.uid)))
      .then(snap => setRecords(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
  }, []);

  const subjects = [...new Set(records.map(r => r.subject))];

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <div className="page-title">My Attendance</div>
        </div>
        <div className="grid-3" style={{ marginBottom: 24 }}>
          {subjects.map(sub => {
            const subRec = records.filter(r => r.subject === sub);
            const pct = Math.round(subRec.filter(r => r.status === "Present").length / subRec.length * 100);
            return (
              <div key={sub} className="card" style={{ borderTop: `4px solid ${pct >= 75 ? "#10b981" : "#ef4444"}` }}>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>{sub}</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: pct >= 75 ? "#10b981" : "#ef4444" }}>{pct}%</div>
                <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                  {subRec.filter(r => r.status === "Present").length}/{subRec.length} classes
                </div>
                {pct < 75 && <div className="badge badge-red" style={{ marginTop: 8 }}>⚠️ Below 75%</div>}
              </div>
            );
          })}
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 16, fontWeight: 600 }}>Detailed Records</h3>
          {records.length === 0 ? <p style={{ color: "var(--text-muted)" }}>No records found.</p> : (
            <table>
              <thead><tr><th>Date</th><th>Subject</th><th>Status</th></tr></thead>
              <tbody>
                {records.sort((a, b) => new Date(b.date) - new Date(a.date)).map(r => (
                  <tr key={r.id}>
                    <td>{r.date}</td>
                    <td>{r.subject}</td>
                    <td><span className={`badge ${r.status === "Present" ? "badge-green" : r.status === "Absent" ? "badge-red" : "badge-yellow"}`}>{r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}