import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import { collection, getDocs, addDoc, query, where } from "firebase/firestore";
import Sidebar from "../../components/Sidebar";
import toast from "react-hot-toast";

export default function AttendanceMarking() {
  const { userData } = useAuth();
  const [students, setStudents] = useState([]);
  const [subject, setSubject] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendance, setAttendance] = useState({});
  const [saving, setSaving] = useState(false);

  const subjects = ["Mathematics", "Physics", "DSA", "DBMS", "OS", "Networks", "English"];

  useEffect(() => {
    getDocs(collection(db, "studentRecords"))
      .then(snap => {
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setStudents(list);
        const init = {};
        list.forEach(s => init[s.id] = "Present");
        setAttendance(init);
      });
  }, []);

  async function submitAttendance() {
    if (!subject) return toast.error("Select a subject");
    setSaving(true);
    const batch = students.map(s => addDoc(collection(db, "attendance"), {
      studentId: s.id,
      studentName: s.name,
      rollNo: s.rollNo,
      subject,
      date,
      status: attendance[s.id] || "Present",
      markedBy: userData?.name,
      createdAt: new Date().toISOString()
    }));
    await Promise.all(batch);
    toast.success(`Attendance saved for ${students.length} students!`);
    setSaving(false);
  }

  const presentCount = Object.values(attendance).filter(v => v === "Present").length;

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <div className="page-title">Mark Attendance</div>
          <div style={{ display: "flex", gap: 8 }}>
            <span className="badge badge-green">Present: {presentCount}</span>
            <span className="badge badge-red">Absent: {students.length - presentCount}</span>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <div className="grid-3">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Subject</label>
              <select value={subject} onChange={e => setSubject(e.target.value)}>
                <option value="">Select Subject</option>
                {subjects.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Date</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
              <button className="btn btn-outline" onClick={() => {
                const all = {};
                students.forEach(s => all[s.id] = "Present");
                setAttendance(all);
              }}>All Present</button>
              <button className="btn btn-outline" onClick={() => {
                const all = {};
                students.forEach(s => all[s.id] = "Absent");
                setAttendance(all);
              }}>All Absent</button>
            </div>
          </div>
        </div>

        <div className="card">
          <table>
            <thead><tr><th>#</th><th>Name</th><th>Roll No</th><th>Department</th><th>Status</th></tr></thead>
            <tbody>
              {students.map((s, i) => (
                <tr key={s.id}>
                  <td>{i + 1}</td>
                  <td style={{ fontWeight: 500 }}>{s.name}</td>
                  <td>{s.rollNo}</td>
                  <td>{s.department}</td>
                  <td>
                    <div style={{ display: "flex", gap: 6 }}>
                      {["Present", "Absent", "Late"].map(status => (
                        <button key={status} className="btn"
                          style={{
                            padding: "4px 10px", fontSize: 12,
                            background: attendance[s.id] === status
                              ? (status === "Present" ? "#10b981" : status === "Absent" ? "#ef4444" : "#f59e0b")
                              : "var(--bg)",
                            color: attendance[s.id] === status ? "white" : "var(--text-muted)"
                          }}
                          onClick={() => setAttendance({ ...attendance, [s.id]: status })}>
                          {status}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ marginTop: 20 }}>
            <button className="btn btn-primary" style={{ padding: "12px 32px" }}
              onClick={submitAttendance} disabled={saving}>
              {saving ? "Saving..." : "✅ Submit Attendance"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}