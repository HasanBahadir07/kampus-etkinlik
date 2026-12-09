# Kampüs Etkinlikleri · Backend (Sprint 10)

Hasan Bahadır Yıldız · 2311012017

Etkinlikleri JSON olarak veren Node + Express REST API. Veriler MongoDB'de durur; uygulama veritabanıyla Mongoose üzerinden konuşur. Geliştirmede yerel MongoDB, canlıda MongoDB Atlas (Frankfurt, M0) kullanılır.

Sprint 10 ile kullanıcılar kaydolur, giriş yapar ve JWT token alır. Etkinlikleri herkes okuyabilir; oluşturmak için token gerekir, değiştirmek ve silmek için etkinliğin sahibi olmak gerekir.

## Çalıştırma

```
cd backend
npm install
cp .env.example .env      # MONGODB_URI, JWT_SECRET ve CORS_ORIGIN satırlarını doldur
npm run seed              # seed kullanıcısı + 6 test etkinliği
npm run dev
```

Sunucu `http://localhost:3000` adresinde açılır. Açılırken `JWT_SECRET`, `JWT_EXPIRES_IN` ya da `CORS_ORIGIN` yoksa hata verip durur; sonra veritabanına bağlanır, bağlanamazsa yine durur.

| Komut | Ne yapar |
| ----- | -------- |
| `npm run dev` | `node --watch` ile başlatır; dosya değişince yeniden başlar |
| `npm start` | Sunucuyu izleme olmadan başlatır |
| `npm run seed` | `MONGODB_URI` veritabanındaki etkinlikleri ve kullanıcıları silip seed kullanıcısını ve 6 etkinliği yükler |
| `npm run seed:local` | Aynısını yerel `mongodb://localhost:27017/kampus` için yapar |

## Ortam değişkenleri

| Değişken | Zorunlu | Açıklama |
| -------- | ------- | -------- |
| `PORT` | hayır (`3000`) | Sunucunun dinlediği port |
| `MONGODB_URI` | hayır (yerel `mongodb://localhost:27017/kampus`) | Veritabanı adresi. Atlas için `mongodb+srv://...mongodb.net/kampus` |
| `JWT_SECRET` | **evet** | Token'ları imzalayan gizli anahtar. Uzun ve rastgele olmalı |
| `JWT_EXPIRES_IN` | **evet** | Token'ın geçerlilik süresi, ör. `1h` |
| `CORS_ORIGIN` | **evet** | Tarayıcıdan istek atmasına izin verilen tek adres (frontend), ör. `http://localhost:5173`. Sonunda `/` olmaz; `localhost` ile `127.0.0.1` farklı sayılır |

Rastgele bir secret üretmek için:

```
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Gerçek değerler `.env` dosyasında durur ve GitHub'a gönderilmez (`.gitignore`). Kodda yedek secret yoktur; secret her yerde `process.env.JWT_SECRET` ile okunur. Hangi değişkenlerin gerektiği `.env.example` içinde. Loglarda veritabanı adresinin kullanıcı adı ve şifre kısmı `***` ile gizlenir.

## Veri modelleri

### User · `src/models/user-model.js` · koleksiyon: `users`

| Alan | Tür | Kural |
| ---- | --- | ----- |
| `name` | String | zorunlu |
| `email` | String | zorunlu, benzersiz, küçük harfe çevrilir, boşluklar silinir |
| `passwordHash` | String | zorunlu, bcrypt hash (maliyet 10). Düz parola hiç saklanmaz |
| `createdAt`, `updatedAt` | Date | Mongoose otomatik ekler |

`toJSON` ayarı `passwordHash` ve `__v` alanlarını siler; bu yüzden hiçbir yanıtta hash görünmez.

### Event · `src/models/event-model.js` · koleksiyon: `events`

| Alan | Tür | Kural |
| ---- | --- | ----- |
| `title` | String | zorunlu |
| `category` | String | zorunlu: `Seminer`, `Atölye`, `Söyleşi`, `Yarışma` |
| `date` | Date | zorunlu. API'de `GG-AA-YYYY` (ör. `20-12-2026`), veritabanında gerçek tarih |
| `time` | String | varsayılan `""` |
| `capacity` | Number | varsayılan `0`, en az `0` |
| `location` | String | varsayılan `""` |
| `description` | String | varsayılan `""` |
| `owner` | ObjectId → User | zorunlu. Etkinliği oluşturan kullanıcının `_id`'si, token'dan gelir |
| `createdAt`, `updatedAt` | Date | Mongoose otomatik ekler |

## REST sözleşmesi

| Method | Endpoint | Token | Başarılı | Hata |
| ------ | -------- | ----- | -------- | ---- |
| GET | `/health` | — | 200 | — |
| POST | `/auth/register` | — | 201 · kullanıcı | 400, 409 |
| POST | `/auth/login` | — | 200 · `{ token, user }` | 400, 401 |
| GET | `/auth/me` | gerekli | 200 · token sahibi | 401 |
| GET | `/events` (`?search=` & `?category=`) | — | 200 · tarihe göre sıralı | — |
| GET | `/events/upcoming` | — | 200 · bugün ve sonrası, en yakın önce | — |
| GET | `/events/:id` | — | 200 | 404 |
| POST | `/events` | gerekli | 201 | 400, 401 |
| PATCH | `/events/:id` | gerekli, sahibi | 200 · güncel kayıt | 400, 401, 403, 404 |
| DELETE | `/events/:id` | gerekli, sahibi | 204 · gövde yok | 401, 403, 404 |

Status code'lar: 200 tamam · 201 oluşturuldu · 204 içerik yok · 400 eksik/yanlış veri · 401 token yok ya da geçersiz · 403 başkasının etkinliği · 404 bulunamadı · 409 e-posta zaten kayıtlı · 500 sunucu hatası

### Hata biçimi

Bütün hatalar aynı biçimde döner:

```json
{ "error": { "message": "Event not found" } }
```

Geçersiz biçimdeki id'ler (ör. `/events/yok`) de 404 döner.

### Kayıt · POST /auth/register

```json
{ "name": "Ayşe", "email": "ayse@ornek.com", "password": "gizli123" }
```

201 → `{ "_id": "…", "name": "Ayşe", "email": "ayse@ornek.com", "createdAt": "…", "updatedAt": "…" }`

Alanlardan biri eksikse 400, parola 6 karakterden kısaysa 400, e-posta kayıtlıysa (büyük/küçük harf fark etmez) 409.

### Giriş · POST /auth/login

```json
{ "email": "ayse@ornek.com", "password": "gizli123" }
```

200 → `{ "token": "eyJhbGciOi…", "user": { "_id": "…", "name": "Ayşe", "email": "…" } }`

E-posta kayıtlı değilse de parola yanlışsa da aynı yanıt döner: 401 `Invalid email or password`. Böylece sitede kimin kayıtlı olduğu öğrenilemez. Token'ın payload'ında sadece `sub` (kullanıcı `_id`'si) ve süre bilgisi vardır.

### Token gönderme

Korumalı isteklere başlık eklenir:

```
Authorization: Bearer eyJhbGciOi…
```

`src/middleware/auth.js` token'ı `jwt.verify` ile doğrular (decode değil). Başlık yoksa, `Bearer ` ile başlamıyorsa, token bozuksa, başka bir secret'la imzalanmışsa ya da süresi dolmuşsa 401 döner.

### Sahiplik

- POST `/events`: `owner` body'den değil token'dan alınır. Body'ye başka birinin `_id`'si yazılsa da yok sayılır.
- PATCH ve DELETE: önce etkinlik bulunur (yoksa 404), sonra sahibine bakılır (değilse 403), sonra işlem yapılır.
- PATCH ile `_id`, `createdAt`, `updatedAt`, `__v` ve `owner` değiştirilemez (400).

### POST /events gövdesi

`title`, `category` ve `date` zorunlu; diğer alanlar isteğe bağlı. Şemaya uymayan veri (ör. `date: "2026-12-20"`, `category: "Parti"`, negatif `capacity`) 400 döner.

```json
{
  "title": "Git Atölyesi",
  "category": "Atölye",
  "date": "20-12-2026",
  "capacity": 30
}
```

## Klasör yapısı

```
backend/
  src/
    app.js                           Express uygulaması, CORS (yalnızca CORS_ORIGIN), route'lar (/auth, /events), hata yakalayıcı
    server.js                        .env'i okur, secret ya da CORS_ORIGIN yoksa durur, veritabanına bağlanır, portu dinler
    seed.js                          Seed kullanıcısını ve test etkinliklerini yükler
    config/db.js                     Mongoose bağlantısı, bağlantı olayları, düzgün kapanış
    middleware/auth.js               Bearer token'ı doğrular, req.user = { id }
    models/user-model.js             Kullanıcı şeması (passwordHash yanıtlarda gizli)
    models/event-model.js            Etkinlik şeması (+ owner)
    controllers/auth-controller.js   register, login, me
    controllers/event-controller.js  Etkinlik CRUD ve sahiplik kontrolü
    routes/auth-routes.js            /auth/register, /auth/login, /auth/me
    routes/event-routes.js           /events (yazma rotalarında auth)
    utils/date.js                    GG-AA-YYYY ↔ Date
    data/seed-events.js              6 test etkinliği (2'si geçmiş tarihli)
  requests/kampus-api.json           Sprint 9 Postman collection (18 istek, 45 test)
  requests/kampus-auth.json          Sprint 10 Postman collection (26 istek, 57 test)
  requests/run-results.json          Sprint 9 Collection Runner sonucu
  requests/run-results-sprint10.json Sprint 10 koleksiyonu sonucu
  .env.example
  .gitignore
  package.json
```

## Test

Sunucu açıkken (`npm run seed`, sonra `npm run dev`):

```
npm i -g newman
newman run requests/kampus-auth.json
```

`requests/kampus-auth.json` Postman'e de içe aktarılabilir (Import). Adres `baseUrl` değişkeninde (`http://localhost:3000`). Her çalıştırma yeni e-postalarla A ve B kullanıcılarını oluşturduğu için istediğin kadar tekrar çalıştırılabilir. Login istekleri token'ı `tokenA` / `tokenB` koleksiyon değişkenine yazar; diğer istekler Authorization sekmesinde Bearer Token olarak bunu kullanır.

| # | Senaryo | Beklenen |
| - | ------- | -------- |
| 01–02 | A ve B kaydolur | 201, `passwordHash` yok |
| 03 | Aynı e-posta (büyük harfle) | 409 |
| 04–05 | Eksik alan, kısa parola | 400 |
| 06–07 | A ve B giriş yapar | 200, `{ token, user }` |
| 08–09 | Yanlış parola, olmayan e-posta | 401, aynı mesaj |
| 10 | `/auth/me` token ile | 200, A |
| 11–14 | `/auth/me` token yok, `Bearer` yok, son harfi değişmiş, başka secret | 401 |
| 15–16 | GET `/events`, `/events/upcoming` token'sız | 200 |
| 17 | POST token'sız | 401 |
| 18 | A oluşturur, body'de `owner: B` | 201, owner = A |
| 19–20 | B, A'nın etkinliğine PATCH / DELETE | 403 |
| 21 | A, `owner` değiştirmeye çalışır | 400 |
| 22, 24 | PATCH / DELETE token'sız | 401 |
| 23 | A, PATCH | 200 |
| 25–26 | A, DELETE; tekrar DELETE | 204; 404 |

Sprint 9 koleksiyonundaki (`requests/kampus-api.json`) GET istekleri token istemeden çalışmaya devam eder; POST, PATCH ve DELETE istekleri artık token olmadan 401 alır.

Testten sonra `npm run seed` veritabanını yeniden başlangıç durumuna döndürür.
