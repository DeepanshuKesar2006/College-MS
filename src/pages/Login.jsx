import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import toast from "react-hot-toast";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const cred = await login(email, password);
      const snap = await getDoc(doc(db, "users", cred.user.uid));
      const data = snap.data();
      if (data.role !== role) {
        toast.error(`You are registered as a ${data.role}, not ${role}`);
        setLoading(false);
        return;
      }
      toast.success(`Welcome back, ${data.name}!`);
      navigate(`/${data.role}/dashboard`);
    } catch (err) {
      toast.error("Invalid email or password");
    }
    setLoading(false);
  }

  return (
    <div style={{
      minHeight: "100vh", display: "flex",
      background: "linear-gradient(135deg, #1a3a5c 0%, #2563eb 100%)"
    }}>
      {/* Left panel */}
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        justifyContent: "center", alignItems: "center", color: "white", padding: 40,
        display: window.innerWidth < 768 ? "none" : "flex"
      }}>
        <div style={{ fontSize: 64, marginBottom: 20 }}>🎓</div>
        <h1 style={{ fontSize: 36, fontWeight: 700, marginBottom: 12 }}>CollegeMS</h1>
        <p style={{ opacity: 0.8, textAlign: "center", maxWidth: 300, lineHeight: 1.6 }}>
          A complete management platform for students, teachers, and administrators.
        </p>
        <div style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 12 }}>
          {["✅ Real-time attendance tracking", "📊 Academic results & analytics",
            "📢 Instant announcements", "🔒 Secure role-based access"].map(f => (
            <div key={f} style={{ opacity: 0.85, fontSize: 14 }}>{f}</div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div style={{
        width: "min(450px, 100%)", background: "white",
        display: "flex", alignItems: "center", justifyContent: "center", padding: 40
      }}>
        <div style={{ width: "100%" }}>
          <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 6, color: "var(--primary)" }}>
            Welcome Back
          </h2>
          <p style={{ color: "var(--text-muted)", marginBottom: 28, fontSize: 14 }}>
            Sign in to your account
          </p>

          {/* Role selector */}
          <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
            {["student", "teacher", "admin"].map(r => (
              <button key={r} onClick={() => setRole(r)}
                className="btn" style={{
                  flex: 1, fontSize: 13,
                  background: role === r ? "var(--primary-light)" : "var(--bg)",
                  color: role === r ? "white" : "var(--text-muted)",
                  textTransform: "capitalize"
                }}>
                {r === "student" ? "👨‍🎓" : r === "teacher" ? "👨‍🏫" : "⚙️"} {r}
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@college.edu" required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" required />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: "100%", padding: 14, fontSize: 15 }} disabled={loading}>
              {loading ? "Signing in..." : "Sign In →"}
            </button>
          </form>

          {role === "student" && (
            <p style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "var(--text-muted)" }}>
              New student?{" "}
              <Link to="/register" style={{ color: "var(--primary-light)", fontWeight: 500 }}>
                Create Account
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}