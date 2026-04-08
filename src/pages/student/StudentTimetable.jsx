import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import { collection, query, where, getDocs } from "firebase/firestore";
import Sidebar from "../../components/Sidebar";

export default function StudentTimetable() {
  const { userData } = useAuth();
  const [slots, setSlots] = useState([]);

  useEffect(() => {
    if (!userData?.department) return;
    getDocs(query(collection(db, "timetable"), where("department", "==", userData.department)))
      .then(snap => setSlots(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
  }, [userData]);

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  const times = ["9:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00"];

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header"><div className="page-title">My Timetable — {userData?.department}</div></div>
        <div className="card" style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Time</th>
                {days.map(d => <th key={d}>{d}</th>)}
              </tr>
            </thead>
            <tbody>
              {times.map(time => (
                <tr key={time}>
                  <td style={{ fontWeight: 500, color: "var(--text-muted)", fontSize: 13 }}>{time}</td>
                  {days.map(day => {
                    const slot = slots.find(s => s.day === day && s.time === time);
                    return (
                      <td key={day}>
                        {slot ? (
                          <div style={{ background: "#dbeafe", borderRadius: 6, padding: "6px 10px" }}>
                            <div style={{ fontWeight: 500, fontSize: 13, color: "#1d4ed8" }}>{slot.subject}</div>
                            <div style={{ fontSize: 11, color: "#3b82f6" }}>{slot.teacher} • {slot.room}</div>
                          </div>
                        ) : <span style={{ color: "#cbd5e1", fontSize: 12 }}>—</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}