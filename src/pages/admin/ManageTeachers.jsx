import { useEffect, useState } from "react";
import { db, auth } from "../../firebase";
import { collection, getDocs, addDoc, deleteDoc, doc, query, where } from "firebase/firestore";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc } from "firebase/firestore";
import Sidebar from "../../components/Sidebar";
import toast from "react-hot-toast";

const empty = { name: "", email: "", password: "", department: "CSE", subject: "" };
const depts = ["CSE", "ECE", "ME", "Civil", "IT", "MBA", "MCA"];

export default function ManageTeachers() {
  const [teachers, setTeachers] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  async function load() {
    const snap = await getDocs(query(collection(db, "users"), where("role", "==", "teacher")));
    setTeachers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }
  useEffect(() => { load(); }, []);

  async function addTeacher() {
    if (!form.name || !form.email || !form.password) return toast.error("Fill all required fields");
    setSaving(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, form.email, form.password);
      await setDoc(doc(db, "users", cred.user.uid), {
        name: form.name, email: form.email, role: "teacher",
        department: form.department, subject: form.subject,
        createdAt: new Date().toISOString()
      });
      toast.success("Teacher added!"); setModal(false); setForm(empty); load();
    } catch (err) {
      toast.error(err.message.includes("email-already-in-use") ? "Email already in use" : "Failed to add teacher");
    }
    setSaving(false);
  }

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <div className="page-title">Manage Teachers</div>
          <button className="btn btn-primary" onClick={() => { setForm(empty); setModal(true); }}>+ Add Teacher</button>
        </div>
        <div className="card">
          <table>
            <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Department</th><th>Subject</th><th>Status</th></tr></thead>
            <tbody>
              {teachers.map((t, i) => (
                <tr key={t.id}>
                  <td>{i + 1}</td>
                  <td style={{ fontWeight: 500 }}>{t.name}</td>
                  <td style={{ color: "var(--text-muted)" }}>{t.email}</td>
                  <td><span className="badge badge-blue">{t.department}</span></td>
                  <td>{t.subject || "—"}</td>
                  <td><span className="badge badge-green">Active</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {modal && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
            <div className="modal">
              <div className="modal-header">
                <span className="modal-title">Add New Teacher</span>
                <button className="close-btn" onClick={() => setModal(false)}>✕</button>
              </div>
              <div className="form-group"><label className="form-label">Full Name *</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Email *</label>
                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Password *</label>
                <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></div>
              <div className="grid-2">
                <div className="form-group"><label className="form-label">Department</label>
                  <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                    {depts.map(d => <option key={d}>{d}</option>)}
                  </select></div>
                <div className="form-group"><label className="form-label">Subject</label>
                  <input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} placeholder="Mathematics" /></div>
              </div>
              <button className="btn btn-primary" style={{ width: "100%" }} onClick={addTeacher} disabled={saving}>
                {saving ? "Creating..." : "Create Teacher Account"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}