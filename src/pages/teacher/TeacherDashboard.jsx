import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import { collection, getDocs, query, where } from "firebase/firestore";
import StatCard from "../../components/StatCard";
import Sidebar from "../../components/Sidebar";

export default function TeacherDashboard() {
  const { userData } = useAuth();
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);

  useEffect(() => {
    getDocs(query(collection(db, "users"), where("role", "==", "student")))
      .then(snap => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    getDocs(collection(db, "attendance"))
      .then(snap => setAttendance(snap.docs.map(d => d.data())));
  }, []);

  const avgAtt = attendance.length > 0
    ? Math.round(attendance.filter(a => a.status === "Present").length / attendance.length * 100) : 0;

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <div className="page-title">Welcome, {userData?.name} 👨‍🏫</div>
        </div>
        <div className="grid-3" style={{ marginBottom: 24 }}>
          <StatCard title="Total Students" value={students.length} icon="👥" color="#2563eb" />
          <StatCard title="Avg. Attendance" value={`${avgAtt}%`} icon="📋" color={avgAtt >= 75 ? "#10b981" : "#ef4444"} />
          <StatCard title="Attendance Records" value={attendance.length} icon="✅" color="#8b5cf6" />
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 16, fontWeight: 600 }}>Recent Students</h3>
          <table>
            <thead><tr><th>Name</th><th>Roll No</th><th>Department</th><th>Email</th></tr></thead>
            <tbody>
              {students.slice(0, 8).map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 500 }}>{s.name}</td>
                  <td>{s.rollNo}</td>
                  <td><span className="badge badge-blue">{s.department}</span></td>
                  <td style={{ color: "var(--text-muted)" }}>{s.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}