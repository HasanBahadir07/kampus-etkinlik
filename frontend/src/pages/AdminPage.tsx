import { useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { ErrorMessage, Loading } from "../components/common/Status";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import type { CampusEvent } from "../types/campus-event";
import { formatDate } from "../utils/format-date";

function AdminPage() {
  const { user } = useAuth();
  const { events, loading, error, deleteEvent } = useEvents();
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(event: CampusEvent) {
    if (!window.confirm(`"${event.title}" silinsin mi?`)) return;

    setActionError("");
    setDeletingId(event._id);
    try {
      await deleteEvent(event._id); // önce API, sonra state (context'te)
    } catch (err) {
      setActionError(getErrorMessage(err)); // 403 → "Bu etkinlik size ait değil."
    } finally {
      setDeletingId(null);
    }
  }

  let content;
  if (loading) {
    content = <Loading />;
  } else if (error) {
    content = <ErrorMessage message={error} />;
  } else if (events.length === 0) {
    content = <p className="sonuc">Henüz etkinlik yok.</p>;
  } else {
    content = (
      <table className="tablo">
        <thead>
          <tr>
            <th>Etkinlik</th>
            <th>Tarih</th>
            <th>Kategori</th>
            <th>İşlemler</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => {
            // Düğmeler yalnızca sahibine; asıl kontrol backend'de (403)
            const isOwner = user !== null && event.owner === user._id;
            return (
              <tr key={event._id}>
                <td data-baslik="Etkinlik">
                  <Link to={`/events/${event._id}`}>{event.title}</Link>
                </td>
                <td data-baslik="Tarih">{formatDate(event.date)}</td>
                <td data-baslik="Kategori">{event.category}</td>
                <td className="islemler-hucre">
                  {isOwner && (
                    <div className="islemler">
                      <Link className="buton" to={`/admin/${event._id}/edit`}>
                        Düzenle
                      </Link>
                      <button
                        className="buton buton-sil"
                        type="button"
                        disabled={deletingId === event._id}
                        onClick={() => handleDelete(event)}
                      >
                        {deletingId === event._id ? "Siliniyor…" : "Sil"}
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  }

  return (
    <>
      <h2 className="bolum-baslik">Etkinlik Yönetimi</h2>
      <p>
        <Link className="buton" to="/admin/new">
          + Yeni etkinlik
        </Link>
      </p>
      <ErrorMessage message={actionError} />
      {content}
    </>
  );
}

export default AdminPage;
