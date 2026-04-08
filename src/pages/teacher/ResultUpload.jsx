import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import Sidebar from "../../components/Sidebar";
import toast from "react-hot-toast";

export default function ResultUpload() {
  const { userData } = useAuth();
  const [students, setStudents] = useState([]);
  const [subject, setSubject] = useState("Mathematics");
  const [examType, setExamType] = useState("Mid-term");
  const [maxMarks, setMaxMarks] = useState(100);
  const [marks, setMarks] = useState({});
  const [saving, setSaving] = useState(false);
  const subjects = ["Mathematics", "Physics", "DSA", "DBMS", "OS", "Networks", "English"];
  const exams = ["Mid-term", "End-term", "Quiz-1", "Quiz-2", "Assignment"];

  useEffect(() => {
    getDocs(collection(db, "studentRecords"))
      .then(snap => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
  }, []);

  async function submitResults() {
    setSaving(true);
    const batch = students.filter(s => marks[s.id] !== undefined).map(s =>
      addDoc(collection(db, "results"), {
        studentId: s.id, studentName: s.name, rollNo: s.rollNo,
        subject, examType, maxMarks: Number(maxMarks),
        marksObtained: Number(marks[s.id]),
        uploadedBy: userData?.name,
        createdAt: new Date().toISOString()
      })
    );
    await Promise.all(batch);
    toast.success("Results uploaded!");
    setMarks({});
    setSaving(false);
  }

  const classAvg = Object.values(marks).length > 0
    ? Math.round(Object.values(marks).reduce((a, b) => a + Number(b), 0) / Object.values(marks).length)
    : 0;

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <div className="page-title">Upload Results</div>
          {Object.values(marks).length > 0 && (
            <div style={{ display: "flex", gap: 8 }}>
              <span className="badge badge-blue">Class Avg: {classAvg}/{maxMarks}</span>
              <span className="badge badge-green">Highest: {Math.max(...Object.values(marks).map(Number))}</span>
            </div>
          )}
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <div className="grid-3">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Subject</label>
              <select value={subject} onChange={e => setSubject(e.target.value)}>
                {subjects.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Exam Type</label>
              <select value={examType} onChange={e => setExamType(e.target.value)}>
                {exams.map(e => <option key={e}>{e}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Max Marks</label>
              <input type="number" value={maxMarks} onChange={e => setMaxMarks(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="card">
          <table>
            <thead><tr><th>#</th><th>Name</th><th>Roll No</th><th>Marks Obtained</th><th>%</th></tr></thead>
            <tbody>
              {students.map((s, i) => {
                const pct = marks[s.id] ? Math.round(marks[s.id] / maxMarks * 100) : null;
                return (
                  <tr key={s.id}>
                    <td>{i + 1}</td>
                    <td style={{ fontWeight: 500 }}>{s.name}</td>
                    <td>{s.rollNo}</td>
                    <td style={{ width: 150 }}>
                      <input type="number" min="0" max={maxMarks}
                        style={{ width: 100 }}
                        value={marks[s.id] || ""}
                        onChange={e => setMarks({ ...marks, [s.id]: e.target.value })}
                        placeholder="—" />
                    </td>
                    <td>
                      {pct !== null && (
                        <span className={`badge ${pct >= 75 ? "badge-green" : pct >= 40 ? "badge-yellow" : "badge-red"}`}>
                          {pct}%
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div style={{ marginTop: 20 }}>
            <button className="btn btn-primary" style={{ padding: "12px 32px" }}
              onClick={submitResults} disabled={saving}>
              {saving ? "Uploading..." : "📤 Upload Results"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}