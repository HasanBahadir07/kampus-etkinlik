import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";

// Token ve CORS için gereken ayarlar yoksa hiç başlama.
// Koda yedek değer yazılmaz: secret ve izinli adres yalnızca .env'den gelir.
// (CORS_ORIGIN boş kalırsa cors paketi her siteye izin verirdi.)
const REQUIRED_ENV = ["JWT_SECRET", "JWT_EXPIRES_IN", "CORS_ORIGIN"];
const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(
    `Eksik ortam değişkeni: ${missing.join(", ")}. .env.example'a bakıp .env dosyasına ekleyin.`,
  );
  process.exit(1);
}

const PORT = process.env.PORT || 3000;

// Önce veritabanına bağlan, sonra istekleri kabul et.
try {
  await connectDB();
  app.listen(PORT, () => console.log(`API: http://localhost:${PORT}`));
} catch (err) {
  console.error("Veritabanına bağlanılamadı:", err.message);
  process.exit(1);
}
