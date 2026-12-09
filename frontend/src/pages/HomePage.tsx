import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { getUpcomingEvents } from "../api/event-service";
import { ErrorMessage, Loading } from "../components/common/Status";
import EventList from "../components/events/EventList";
import type { CampusEvent } from "../types/campus-event";

const SHOW_COUNT = 2;

function HomePage() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Yaklaşanları backend seçer ve sıralar: GET /events/upcoming
  useEffect(() => {
    let cancelled = false;
    getUpcomingEvents()
      .then((list) => {
        if (!cancelled) setEvents(list.slice(0, SHOW_COUNT));
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  let content;
  if (loading) content = <Loading />;
  else if (error) content = <ErrorMessage message={error} />;
  else content = <EventList events={events} emptyText="Yaklaşan etkinlik yok." />;

  return (
    <>
      <h2 className="bolum-baslik">Yaklaşan Etkinlikler</h2>
      {content}
      <Link className="buton" to="/events">
        Tüm etkinlikleri gör
      </Link>
    </>
  );
}

export default HomePage;
