# Kampüs Etkinlikleri

Hasan Bahadır Yıldız · 2311012017

**Canlı adres (Vercel):** https://hasanbahadiryildiz-frontend.vercel.app

Fakültedeki seminer, atölye ve söyleşileri listeleyen, ekleyip güncellenebilen ve silinebilen kampüs etkinlik uygulaması. Güncel uygulama Vite + React + TypeScript + React Router ile [`frontend/`](frontend/) klasöründe; etkinlikleri JSON olarak veren Node + Express REST API [`backend/`](backend/) klasöründe.

## Kurulum (Sprint 11: frontend + backend birlikte)

İki terminal gerekir; ikisi de açık olmalı.

```
cd backend
npm install
cp .env.example .env      # MONGODB_URI, JWT_SECRET, CORS_ORIGIN
npm run seed
npm run dev               # http://localhost:3000
```

```
cd frontend
npm install
cp .env.example .env      # VITE_API_BASE_URL=http://localhost:3000
npm run dev               # http://localhost:5173
```

## Route listesi

| Adres | Sayfa |
| ----- | ----- |
| `/` | HomePage |
| `/events` | EventsPage |
| `/events/:id` | EventDetailPage |
| `/login` | LoginPage |
| `/register` | RegisterPage |
| `/forgot-password` | ForgotPasswordPage |
| `/admin` | AdminPage |
| `/admin/new` | AddEventPage |
| `/admin/:id/edit` | EditEventPage |
| `*` | NotFoundPage |

Ayrıntılar: [frontend/README.md](frontend/README.md)

## Backend

API `http://localhost:3000` adresinde açılır ve CORS ile yalnızca `CORS_ORIGIN` adresine izin verir. REST sözleşmesi: [backend/README.md](backend/README.md)

## Klasörler

- `backend/`: Sprint 7–11, Express REST API, MongoDB, JWT ile kayıt/giriş, CORS
- `frontend/`: Sprint 4–6, vize ve Sprint 11, API'ye Axios ile bağlı React uygulaması
- `sprint1/`: semantik HTML sayfaları
- `sprint2/`: CSS
- `sprint3/`: ES6 modülleri ve JavaScript
