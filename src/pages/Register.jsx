import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", rollNo: "", department: "CSE" });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const depts = ["CSE", "ECE", "ME", "Civil", "IT", "MBA", "MCA"];

  async function handleRegister(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form.email, form.password, form.name, "student", form.rollNo, form.department);
      toast.success("Account created! Please login.");
      navigate("/login");
    } catch (err) {
      toast.error(err.message.includes("email-already-in-use") ? "Email already registered" : "Registration failed");
    }
    setLoading(false);
  }

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "linear-gradient(135deg, #1a3a5c 0%, #2563eb 100%)", padding: 20
    }}>
      <div style={{ background: "white", borderRadius: 16, padding: 40, width: "min(480px, 100%)" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 40 }}>🎓</div>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: "var(--primary)" }}>Student Registration</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Create your student account</p>
        </div>
        <form onSubmit={handleRegister}>
          <div className="grid-2" style={{ marginBottom: 0 }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Arjun Singh" required />
            </div>
            <div className="form-group">
              <label className="form-label">Roll Number</label>
              <input value={form.rollNo} onChange={e => setForm({...form, rollNo: e.target.value})} placeholder="21CS001" required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Department</label>
            <select value={form.department} onChange={e => setForm({...form, department: e.target.value})}>
              {depts.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="21cs001@college.edu" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password (min 6 characters)</label>
            <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="••••••••" minLength={6} required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: "100%", padding: 14 }} disabled={loading}>
            {loading ? "Creating account..." : "Create Account →"}
          </button>
        </form>
        <p style={{ textAlign: "center", marginTop: 16, fontSize: 14, color: "var(--text-muted)" }}>
          Already have an account? <Link to="/login" style={{ color: "var(--primary-light)", fontWeight: 500 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}