import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import { collection, query, where, getDocs } from "firebase/firestore";
import Sidebar from "../../components/Sidebar";

export default function StudentResults() {
  const { user } = useAuth();
  const [results, setResults] = useState([]);

  useEffect(() => {
    getDocs(query(collection(db, "results"), where("studentId", "==", user.uid)))
      .then(snap => setResults(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
  }, []);

  function getGrade(pct) {
    if (pct >= 90) return "A+";
    if (pct >= 80) return "A";
    if (pct >= 70) return "B";
    if (pct >= 60) return "C";
    if (pct >= 50) return "D";
    return "F";
  }

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header"><div className="page-title">My Results</div></div>
        <div className="card">
          {results.length === 0 ? <p style={{ color: "var(--text-muted)" }}>No results published yet.</p> : (
            <table>
              <thead><tr><th>Subject</th><th>Exam</th><th>Marks</th><th>Max</th><th>%</th><th>Grade</th><th>Result</th></tr></thead>
              <tbody>
                {results.map(r => {
                  const pct = Math.round(r.marksObtained / r.maxMarks * 100);
                  return (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 500 }}>{r.subject}</td>
                      <td>{r.examType}</td>
                      <td>{r.marksObtained}</td>
                      <td>{r.maxMarks}</td>
                      <td>{pct}%</td>
                      <td><span className="badge badge-blue">{getGrade(pct)}</span></td>
                      <td><span className={`badge ${pct >= 40 ? "badge-green" : "badge-red"}`}>{pct >= 40 ? "Pass" : "Fail"}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}