import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import StatCard from "../../components/StatCard";
import Sidebar from "../../components/Sidebar";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

const COLORS = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function AdminDashboard() {
  const [stats, setStats] = useState({ students: 0, teachers: 0, announcements: 0 });
  const [deptData, setDeptData] = useState([]);
  const [attendance, setAttendance] = useState([]);

  useEffect(() => {
    async function load() {
      const [studSnap, teachSnap, annSnap, recSnap, attSnap] = await Promise.all([
        getDocs(query(collection(db, "users"), where("role", "==", "student"))),
        getDocs(query(collection(db, "users"), where("role", "==", "teacher"))),
        getDocs(collection(db, "announcements")),
        getDocs(collection(db, "studentRecords")),
        getDocs(collection(db, "attendance"))
      ]);
      setStats({ students: studSnap.size + recSnap.size, teachers: teachSnap.size, announcements: annSnap.size });

      const depts = {};
      recSnap.docs.forEach(d => {
        const dept = d.data().department || "Other";
        depts[dept] = (depts[dept] || 0) + 1;
      });
      setDeptData(Object.entries(depts).map(([name, value]) => ({ name, value })));
      setAttendance(attSnap.docs.map(d => d.data()));
    }
    load();
  }, []);

  const attPct = attendance.length > 0
    ? Math.round(attendance.filter(a => a.status === "Present").length / attendance.length * 100) : 0;

  const subjectAtt = {};
  attendance.forEach(a => {
    if (!subjectAtt[a.subject]) subjectAtt[a.subject] = { p: 0, t: 0 };
    subjectAtt[a.subject].t++;
    if (a.status === "Present") subjectAtt[a.subject].p++;
  });
  const attChart = Object.entries(subjectAtt).map(([s, v]) => ({ subject: s, pct: Math.round(v.p / v.t * 100) }));

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header"><div className="page-title">Admin Dashboard ⚙️</div></div>
        <div className="grid-4" style={{ marginBottom: 24 }}>
          <StatCard title="Total Students" value={stats.students} icon="👨‍🎓" color="#2563eb" />
          <StatCard title="Total Teachers" value={stats.teachers} icon="👨‍🏫" color="#10b981" />
          <StatCard title="Avg. Attendance" value={`${attPct}%`} icon="📋" color={attPct >= 75 ? "#10b981" : "#ef4444"} />
          <StatCard title="Announcements" value={stats.announcements} icon="📢" color="#8b5cf6" />
        </div>
        <div className="grid-2">
          <div className="card">
            <h3 style={{ marginBottom: 16, fontWeight: 600 }}>Department Distribution</h3>
            {deptData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={deptData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${Math.round(percent * 100)}%`}>
                    {deptData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <p style={{ color: "var(--text-muted)" }}>No data yet.</p>}
          </div>
          <div className="card">
            <h3 style={{ marginBottom: 16, fontWeight: 600 }}>Subject-wise Attendance</h3>
            {attChart.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={attChart}>
                  <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip formatter={v => `${v}%`} />
                  <Bar dataKey="pct" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p style={{ color: "var(--text-muted)" }}>No attendance data yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}