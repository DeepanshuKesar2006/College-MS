import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import { collection, addDoc, getDocs, deleteDoc, doc, orderBy, query } from "firebase/firestore";
import Sidebar from "../../components/Sidebar";
import toast from "react-hot-toast";

export default function TeacherAnnouncements() {
  const { userData } = useAuth();
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const snap = await getDocs(query(collection(db, "announcements"), orderBy("createdAt", "desc")));
    setItems(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }

  useEffect(() => { load(); }, []);

  async function post() {
    if (!title || !message) return toast.error("Fill all fields");
    setSaving(true);
    await addDoc(collection(db, "announcements"), {
      title, message, postedBy: userData?.name,
      createdAt: new Date().toISOString()
    });
    toast.success("Announcement posted!");
    setTitle(""); setMessage("");
    setSaving(false); load();
  }

  async function remove(id) {
    await deleteDoc(doc(db, "announcements", id));
    toast.success("Deleted!"); load();
  }

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header"><div className="page-title">📢 Announcements</div></div>
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 16, fontWeight: 600 }}>Post New Announcement</h3>
          <div className="form-group">
            <label className="form-label">Title</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Exam schedule update..." />
          </div>
          <div className="form-group">
            <label className="form-label">Message</label>
            <textarea rows={4} value={message} onChange={e => setMessage(e.target.value)}
              placeholder="Write announcement details..." />
          </div>
          <button className="btn btn-primary" onClick={post} disabled={saving}>
            {saving ? "Posting..." : "📤 Post Announcement"}
          </button>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 16, fontWeight: 600 }}>All Announcements</h3>
          {items.map(a => (
            <div key={a.id} style={{ padding: 16, borderRadius: 8, background: "var(--bg)", marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div style={{ fontWeight: 600 }}>{a.title}</div>
                <button className="btn btn-danger" style={{ padding: "2px 10px", fontSize: 12 }}
                  onClick={() => remove(a.id)}>Delete</button>
              </div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", margin: "4px 0" }}>
                By {a.postedBy} • {new Date(a.createdAt).toLocaleString()}
              </div>
              <div style={{ fontSize: 14, marginTop: 8 }}>{a.message}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}