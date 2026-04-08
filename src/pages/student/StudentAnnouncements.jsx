import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import Sidebar from "../../components/Sidebar";

export default function StudentAnnouncements() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    getDocs(query(collection(db, "announcements"), orderBy("createdAt", "desc")))
      .then(snap => setItems(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
  }, []);

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header"><div className="page-title">📢 Announcements</div></div>
        {items.length === 0 && <div className="card"><p style={{ color: "var(--text-muted)" }}>No announcements yet.</p></div>}
        {items.map(a => (
          <div key={a.id} className="card" style={{ marginBottom: 16, borderLeft: "4px solid var(--primary-light)" }}>
            <div style={{ fontWeight: 600, fontSize: 16 }}>{a.title}</div>
            <div style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>
              {a.postedBy} • {new Date(a.createdAt).toLocaleString()}
            </div>
            <div style={{ marginTop: 12, lineHeight: 1.6 }}>{a.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
}