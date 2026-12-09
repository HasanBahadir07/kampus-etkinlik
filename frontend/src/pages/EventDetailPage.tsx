import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { getEventById } from "../api/event-service";
import { ErrorMessage, Loading } from "../components/common/Status";
import EventDetail from "../components/events/EventDetail";
import { useAuth } from "../context/AuthContext";
import type { CampusEvent } from "../types/campus-event";

function EventDetailPage() {
  const { id = "" } = useParams();
  const { user } = useAuth();

  // Hangi id için yanıt geldiğini de saklarız: id değişince loading kendiliğinden true olur
  const [result, setResult] = useState<{
    id: string;
    event: CampusEvent | null;
    error: string;
  } | null>(null);
  const loading = result?.id !== id;
  const event = loading ? null : result.event;
  const error = loading ? "" : result.error;

  // Sayfa kendi verisini kendisi ister: adres doğrudan açılsa da çalışır
  useEffect(() => {
    let cancelled = false;
    getEventById(id)
      .then((found) => {
        if (!cancelled) setResult({ id, event: found, error: "" });
      })
      .catch((err) => {
        // 404 → "Kayıt bulunamadı."
        if (!cancelled) setResult({ id, event: null, error: getErrorMessage(err) });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <Loading />;

  if (error || !event) {
    return (
      <>
        <h2 className="bolum-baslik">Etkinlik Detayı</h2>
        <ErrorMessage message={error || "Kayıt bulunamadı."} />
        <p>
          <Link className="buton" to="/events">
            &larr; Listeye dön
          </Link>
        </p>
      </>
    );
  }

  return (
    <>
      <h2 className="bolum-baslik">{event.title}</h2>
      <EventDetail event={event} canEdit={user !== null && event.owner === user._id} />
    </>
  );
}

export default EventDetailPage;
