// Test verisini veritabanına yükler. Var olan etkinlikler ve kullanıcılar silinip baştan eklenir.
//   npm run seed        → .env'deki MONGODB_URI (Atlas)
//   npm run seed:local  → mongodb://localhost:27017/kampus
import "dotenv/config";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";

if (process.argv.includes("--local")) {
  delete process.env.MONGODB_URI; // db.js yerel adrese düşer
}

const { connectDB, default: mongoose } = await import("./config/db.js");
const { default: Event } = await import("./models/event-model.js");
const { default: User } = await import("./models/user-model.js");
const { events } = await import("./data/seed-events.js");

try {
  await connectDB();

  // 1. Temizle (kullanıcılar da: yoksa ikinci çalıştırmada aynı e-posta unique hatası verir)
  const { deletedCount: silinenEtkinlik } = await Event.deleteMany({});
  const { deletedCount: silinenKullanici } = await User.deleteMany({});

  // 2. Seed kullanıcısı. Parolanın bilinmesi gerekmiyor: rastgele, ve sadece hash'i saklanır.
  const passwordHash = await bcrypt.hash(randomBytes(24).toString("hex"), 10);
  const seedUser = await User.create({
    name: "Seed Kullanıcısı",
    email: "seed@kampus.local",
    passwordHash,
  });

  // 3-4. Bütün örnek etkinliklerin sahibi seed kullanıcısı
  const inserted = await Event.insertMany(
    events.map((event) => ({ ...event, owner: seedUser._id })),
  );

  console.log(
    `${silinenEtkinlik} etkinlik ve ${silinenKullanici} kullanıcı silindi; ` +
      `1 seed kullanıcısı ve ${inserted.length} etkinlik eklendi.`,
  );
} catch (err) {
  console.error("Seed başarısız:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.connection.close();
}
