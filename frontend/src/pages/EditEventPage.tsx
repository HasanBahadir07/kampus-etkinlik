import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { getEventById } from "../api/event-service";
import { ErrorMessage, Loading } from "../components/common/Status";
import EventForm from "../components/forms/EventForm";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import type { CampusEvent } from "../types/campus-event";
import { toFormData } from "../utils/event-payload";

function EditEventPage() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  const { updateEvent } = useEvents();
  const navigate = useNavigate();

  // Hangi id için yanıt geldiğini de saklarız: id değişince loading kendiliğinden true olur
  const [result, setResult] = useState<{
    id: string;
    event: CampusEvent | null;
    error: string;
  } | null>(null);
  const loading = result?.id !== id;
  const event = loading ? null : result.event;
  const error = loading ? "" : result.error;

  // Adres elle açılabilir: etkinlik listeden değil API'den istenir
  useEffect(() => {
    let cancelled = false;
    getEventById(id)
      .then((found) => {
        if (!cancelled) setResult({ id, event: found, error: "" });
      })
      .catch((err) => {
        if (!cancelled) setResult({ id, event: null, error: getErrorMessage(err) });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  let content;
  if (loading) {
    content = <Loading />;
  } else if (error || !event) {
    content = <ErrorMessage message={error || "Kayıt bulunamadı."} />;
  } else if (event.owner !== user?._id) {
    // Düğme gizli olsa da adres elle yazılabilir; form yerine mesaj
    content = <ErrorMessage message="Bu etkinlik size ait değil." />;
  } else {
    content = (
      <EventForm
        key={event._id}
        initialData={toFormData(event)}
        submitText="Güncelle"
        onSubmit={async (data) => {
          await updateEvent(event._id, data);
          navigate("/admin");
        }}
      />
    );
  }

  return (
    <>
      <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
      {content}
      <p>
        <Link to="/admin">&larr; Yönetime dön</Link>
      </p>
    </>
  );
}

export default EditEventPage;
