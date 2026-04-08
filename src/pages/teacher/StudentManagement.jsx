import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where } from "firebase/firestore";
import Sidebar from "../../components/Sidebar";
import toast from "react-hot-toast";

const empty = { name: "", rollNo: "", department: "CSE", email: "", phone: "", cgpa: "" };
const depts = ["CSE", "ECE", "ME", "Civil", "IT", "MBA", "MCA"];

export default function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");

  async function load() {
    const snap = await getDocs(query(collection(db, "studentRecords")));
    setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }

  useEffect(() => { load(); }, []);

  async function save() {
    if (!form.name || !form.rollNo) return toast.error("Name and Roll No required");
    if (editId) {
      await updateDoc(doc(db, "studentRecords", editId), form);
      toast.success("Student updated!");
    } else {
      await addDoc(collection(db, "studentRecords"), { ...form, createdAt: new Date().toISOString() });
      toast.success("Student added!");
    }
    setModal(false); setForm(empty); setEditId(null); load();
  }

  async function remove(id) {
    if (!confirm("Delete this student?")) return;
    await deleteDoc(doc(db, "studentRecords", id));
    toast.success("Deleted!"); load();
  }

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.rollNo.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <div className="page-title">Student Management</div>
          <button className="btn btn-primary" onClick={() => { setForm(empty); setEditId(null); setModal(true); }}>
            + Add Student
          </button>
        </div>

        <div className="card" style={{ marginBottom: 16 }}>
          <input placeholder="🔍 Search by name or roll number..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="card">
          <div style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 12 }}>
            Total: {filtered.length} students
          </div>
          <table>
            <thead><tr><th>#</th><th>Name</th><th>Roll No</th><th>Dept</th><th>CGPA</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map((s, i) => (
                <tr key={s.id}>
                  <td style={{ color: "var(--text-muted)" }}>{i + 1}</td>
                  <td style={{ fontWeight: 500 }}>{s.name}</td>
                  <td>{s.rollNo}</td>
                  <td><span className="badge badge-blue">{s.department}</span></td>
                  <td>{s.cgpa || "—"}</td>
                  <td style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-outline" style={{ padding: "4px 12px", fontSize: 12 }}
                      onClick={() => { setForm(s); setEditId(s.id); setModal(true); }}>Edit</button>
                    <button className="btn btn-danger" style={{ padding: "4px 12px", fontSize: 12 }}
                      onClick={() => remove(s.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {modal && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
            <div className="modal">
              <div className="modal-header">
                <span className="modal-title">{editId ? "Edit Student" : "Add New Student"}</span>
                <button className="close-btn" onClick={() => setModal(false)}>✕</button>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Roll Number *</label>
                  <input value={form.rollNo} onChange={e => setForm({ ...form, rollNo: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                    {depts.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">CGPA</label>
                  <input value={form.cgpa} onChange={e => setForm({ ...form, cgpa: e.target.value })} placeholder="8.5" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={save}>
                  {editId ? "Update Student" : "Add Student"}
                </button>
                <button className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}