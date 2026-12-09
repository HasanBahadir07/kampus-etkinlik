import { useEffect, useState } from "react";
import { getErrorMessage } from "../api/client";
import { getEvents } from "../api/event-service";
import { ErrorMessage, Loading } from "../components/common/Status";
import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";
import type { CampusEvent, Category } from "../types/campus-event";

// Her tuşta değil, yazma durunca istek at
const SEARCH_DELAY_MS = 300;

function EventsPage() {
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState<Category | "">("");

  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Arama ya da kategori değişince: GET /events?search=...&category=...
  // Süzmeyi backend yapar; burada filter yok.
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      setLoading(true);
      setError("");
      getEvents({ search: searchText, category })
        .then((list) => {
          if (!cancelled) setEvents(list);
        })
        .catch((err) => {
          if (!cancelled) setError(getErrorMessage(err));
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, SEARCH_DELAY_MS);

    // Yeni değer gelince eski zamanlayıcıyı ve geç gelen yanıtı yok say
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchText, category]);

  const isFiltered = searchText.trim() !== "" || category !== "";

  let content;
  if (loading) {
    content = <Loading />;
  } else if (error) {
    content = <ErrorMessage message={error} />;
  } else {
    content = (
      <>
        {events.length > 0 && (
          <p className="sonuc">{events.length} etkinlik listeleniyor.</p>
        )}
        <EventList
          events={events}
          emptyText={
            isFiltered
              ? "Aradığınız kriterlere uygun etkinlik bulunamadı."
              : "Henüz etkinlik yok."
          }
        />
      </>
    );
  }

  return (
    <>
      <h2 className="bolum-baslik">Tüm Etkinlikler</h2>
      <EventFilter
        searchText={searchText}
        category={category}
        onSearchChange={setSearchText}
        onCategoryChange={setCategory}
      />
      {content}
    </>
  );
}

export default EventsPage;
