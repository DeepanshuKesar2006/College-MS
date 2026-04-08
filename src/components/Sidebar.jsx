import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const studentLinks = [
  { to: "/student/dashboard", label: "Dashboard", icon: "🏠" },
  { to: "/student/attendance", label: "Attendance", icon: "📋" },
  { to: "/student/results", label: "Results", icon: "📊" },
  { to: "/student/timetable", label: "Timetable", icon: "📅" },
  { to: "/student/announcements", label: "Announcements", icon: "📢" },
];

const teacherLinks = [
  { to: "/teacher/dashboard", label: "Dashboard", icon: "🏠" },
  { to: "/teacher/students", label: "Students", icon: "👥" },
  { to: "/teacher/attendance", label: "Attendance", icon: "✅" },
  { to: "/teacher/results", label: "Results", icon: "📝" },
  { to: "/teacher/announcements", label: "Announcements", icon: "📢" },
];

const adminLinks = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "🏠" },
  { to: "/admin/teachers", label: "Teachers", icon: "👨‍🏫" },
  { to: "/admin/reports", label: "Reports", icon: "📈" },
];

export default function Sidebar() {
  const { userData, logout } = useAuth();
  const navigate = useNavigate();
  const links = userData?.role === "student" ? studentLinks :
                userData?.role === "teacher" ? teacherLinks : adminLinks;

  async function handleLogout() {
    await logout();
    toast.success("Logged out!");
    navigate("/login");
  }

  return (
    <div style={{
      position: "fixed", top: 0, left: 0, bottom: 0, width: "var(--sidebar-width)",
      background: "var(--primary)", color: "white", display: "flex",
      flexDirection: "column", zIndex: 100, overflowY: "auto"
    }}>
      <div style={{ padding: "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ fontSize: "20px", fontWeight: "700", letterSpacing: "-0.5px" }}>
          🎓 CollegeMS
        </div>
        <div style={{ fontSize: "12px", opacity: 0.6, marginTop: 4 }}>Management System</div>
      </div>

      <div style={{ padding: "16px 12px", flex: 1 }}>
        <div style={{ fontSize: "11px", opacity: 0.5, padding: "8px", textTransform: "uppercase", letterSpacing: "1px" }}>
          {userData?.role} Portal
        </div>
        {links.map(l => (
          <NavLink key={l.to} to={l.to} style={({ isActive }) => ({
            display: "flex", alignItems: "center", gap: 10,
            padding: "10px 12px", borderRadius: 8, marginBottom: 2,
            textDecoration: "none", fontSize: 14, fontWeight: 500,
            background: isActive ? "rgba(255,255,255,0.15)" : "transparent",
            color: isActive ? "white" : "rgba(255,255,255,0.7)",
            transition: "all 0.2s"
          })}>
            <span>{l.icon}</span> {l.label}
          </NavLink>
        ))}
      </div>

      <div style={{ padding: "16px 12px", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ fontSize: 13, padding: "8px 12px", opacity: 0.7 }}>
          👤 {userData?.name}<br/>
          <span style={{ fontSize: 11, opacity: 0.6 }}>{userData?.email}</span>
        </div>
        <button onClick={handleLogout} className="btn" style={{
          width: "100%", background: "rgba(255,255,255,0.1)",
          color: "white", marginTop: 8
        }}>🚪 Logout</button>
      </div>
    </div>
  );
}