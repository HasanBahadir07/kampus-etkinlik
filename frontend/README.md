https://hasanbahadiryildiz-frontend.vercel.app

# Kampüs Etkinlikleri · frontend (Sprint 11: API bağlantısı)

Hasan Bahadır Yıldız · 2311012017. Vite + React + TypeScript + React Router + Axios.

Veriler artık `backend/` klasöründeki Express API'den gelir. İki sunucu da açık olmalı:
backend `localhost:3000`, frontend `localhost:5173`.

## Kurulum

```
npm install
cp .env.example .env      # VITE_API_BASE_URL=http://localhost:3000
npm run dev
```

`.env` değişince Vite yeniden başlatılmalı. API adresi yalnızca `VITE_API_BASE_URL`'den okunur; kodda sabit adres yoktur.
Backend tarafında `CORS_ORIGIN=http://localhost:5173` olmalı.

Üretim derlemesi için `npm run build`, derlemeyi denemek için `npm run preview`.

## Route listesi

| Adres | Sayfa |
| ----- | ----- |
| `/` | HomePage: yaklaşan 2 etkinlik |
| `/events` | EventsPage: liste, arama, kategori filtresi |
| `/events/:id` | EventDetailPage: etkinlik detayı |
| `/login` | LoginPage |
| `/register` | RegisterPage |
| `/forgot-password` | ForgotPasswordPage |
| `/admin` | AdminPage: tablo, düzenle, sil (giriş gerekli) |
| `/admin/new` | AddEventPage (giriş gerekli) |
| `/admin/:id/edit` | EditEventPage (giriş gerekli, yalnızca sahibi) |
| `*` | NotFoundPage |

## Klasör yapısı

- `src/api/client.ts`: tek ortak Axios istemcisi; interceptor token'ı `Authorization: Bearer …` olarak ekler; `getErrorMessage` hatayı kullanıcı cümlesine çevirir.
- `src/api/event-service.ts`: getEvents (search, category parametreli), getUpcomingEvents, getEventById, createEvent, updateEvent, deleteEvent.
- `src/api/auth-service.ts`: register, login, getCurrentUser (`/auth/me`).
- `src/context/AuthContext.tsx`: user, loading, login, logout. Token localStorage'da; açılışta `/auth/me` ile kullanıcı geri yüklenir.
- `src/components/auth/ProtectedRoute.tsx`: giriş yoksa `/login`'e yönlendirir (token kontrolünü bekler).
- `src/components/common/Status.tsx`: "Yükleniyor…" ve `role="alert"` hata mesajı.
- `src/components/layout/`: Header, Navigation (oturuma göre: Giriş/Kayıt ya da Yönetim, ad, Çıkış), Footer.
- `src/components/events/`: EventCard, EventList, EventFilter, EventDetail.
- `src/components/forms/EventForm.tsx`: ekleme ve güncelleme için ortak controlled form.
- `src/context/EventsContext.tsx`: API'den gelen liste, loading, error; async addEvent, updateEvent, deleteEvent (önce API, sonra state).
- `src/pages/`: adrese bağlı 10 sayfa.
- `src/types/`: CampusEvent (`_id`, `owner`), EventPayload, EventFormData, User.
- `src/utils/`: format-date (GG-AA-YYYY ↔ YYYY-AA-GG dönüştürücüler), event-payload, validate-event.
- `vercel.json`: sayfa yenilendiğinde route'ların 404 vermemesi için yönlendirme.
