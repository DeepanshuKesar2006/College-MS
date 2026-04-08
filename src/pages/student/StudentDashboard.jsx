import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import { collection, query, where, getDocs, orderBy, limit } from "firebase/firestore";
import StatCard from "../../components/StatCard";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import Sidebar from "../../components/Sidebar";

export default function StudentDashboard() {
  const { userData, user } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [results, setResults] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [fees, setFees] = useState(null);

  useEffect(() => {
    async function fetchData() {
      // Fetch attendance
      const attSnap = await getDocs(query(collection(db, "attendance"), where("studentId", "==", user.uid)));
      const attData = attSnap.docs.map(d => d.data());
      setAttendance(attData);

      // Fetch results
      const resSnap = await getDocs(query(collection(db, "results"), where("studentId", "==", user.uid)));
      setResults(resSnap.docs.map(d => d.data()));

      // Fetch announcements
      const annSnap = await getDocs(query(collection(db, "announcements"), orderBy("createdAt", "desc"), limit(5)));
      setAnnouncements(annSnap.docs.map(d => ({ id: d.id, ...d.data() })));

      // Fetch fee
      const feeSnap = await getDocs(query(collection(db, "fees"), where("studentId", "==", user.uid)));
      if (!feeSnap.empty) setFees(feeSnap.docs[0].data());
    }
    fetchData();
  }, [user.uid]);

  const totalClasses = attendance.length;
  const presentCount = attendance.filter(a => a.status === "Present").length;
  const attendancePct = totalClasses > 0 ? Math.round((presentCount / totalClasses) * 100) : 0;

  const avgMarks = results.length > 0
    ? Math.round(results.reduce((s, r) => s + (r.marksObtained / r.maxMarks * 100), 0) / results.length)
    : 0;

  // Chart data per subject
  const subjectMap = {};
  attendance.forEach(a => {
    if (!subjectMap[a.subject]) subjectMap[a.subject] = { total: 0, present: 0 };
    subjectMap[a.subject].total++;
    if (a.status === "Present") subjectMap[a.subject].present++;
  });
  const chartData = Object.entries(subjectMap).map(([sub, v]) => ({
    subject: sub, attendance: Math.round(v.present / v.total * 100)
  }));

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <div>
            <div className="page-title">Good Morning, {userData?.name?.split(" ")[0]}! 👋</div>
            <div style={{ color: "var(--text-muted)", fontSize: 14 }}>Roll No: {userData?.rollNo} • {userData?.department}</div>
          </div>
        </div>

        <div className="grid-4" style={{ marginBottom: 24 }}>
          <StatCard title="Attendance" value={`${attendancePct}%`} icon="📋"
            color={attendancePct >= 75 ? "#10b981" : "#ef4444"}
            sub={`${presentCount}/${totalClasses} classes`} />
          <StatCard title="Avg. Marks" value={`${avgMarks}%`} icon="📊" color="#2563eb" sub={`${results.length} exams`} />
          <StatCard title="Subjects" value={Object.keys(subjectMap).length || "—"} icon="📚" color="#8b5cf6" />
          <StatCard title="Fee Status" value={fees ? (fees.paid ? "Paid ✅" : "Due ⚠️") : "—"} icon="💰"
            color={fees?.paid ? "#10b981" : "#f59e0b"} sub={fees ? `₹${fees.amount}` : ""} />
        </div>

        <div className="grid-2">
          <div className="card">
            <h3 style={{ marginBottom: 16, fontSize: 16, fontWeight: 600 }}>Subject-wise Attendance</h3>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="subject" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={v => `${v}%`} />
                  <Bar dataKey="attendance" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p style={{ color: "var(--text-muted)", fontSize: 14 }}>No attendance data yet.</p>}
          </div>

          <div className="card">
            <h3 style={{ marginBottom: 16, fontSize: 16, fontWeight: 600 }}>📢 Recent Announcements</h3>
            {announcements.length === 0 && <p style={{ color: "var(--text-muted)", fontSize: 14 }}>No announcements yet.</p>}
            {announcements.map(a => (
              <div key={a.id} style={{
                padding: "12px", borderRadius: 8, background: "var(--bg)",
                marginBottom: 10, borderLeft: "3px solid var(--primary-light)"
              }}>
                <div style={{ fontWeight: 500, fontSize: 14 }}>{a.title}</div>
                <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>{a.message}</div>
                <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 6 }}>
                  By {a.postedBy} • {new Date(a.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}