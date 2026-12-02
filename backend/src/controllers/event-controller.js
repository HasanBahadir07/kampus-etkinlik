import mongoose from "mongoose";
import Event from "../models/event-model.js";
import { todayStart } from "../utils/date.js";

// PATCH ile değiştirilemeyen alanlar
const KORUNAN_ALANLAR = ["_id", "createdAt", "updatedAt", "__v", "owner"];

function notFound(res) {
  return res.status(404).json({ error: { message: "Event not found" } });
}

function forbidden(res) {
  return res
    .status(403)
    .json({ error: { message: "You can only change your own events" } });
}

// owner bir ObjectId, req.user.id bir metin: === ile karşılaştırılamaz.
// ObjectId.equals metni de kabul eder ve aynı türe çevirip karşılaştırır.
function isOwner(event, userId) {
  return event.owner != null && event.owner.equals(userId);
}

// Şema doğrulaması ve tür dönüşümü hataları istemcinin hatasıdır → 400
function isClientError(err) {
  return err.name === "ValidationError" || err.name === "CastError";
}

// GET /events  (?search=git&category=Atölye isteğe bağlı)
export async function getEvents(req, res, next) {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (typeof category === "string" && category) filter.category = category;
    if (typeof search === "string" && search) {
      // ( * ? gibi işaretler aramayı bozmasın
      const guvenli = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: guvenli, $options: "i" };
    }
    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/upcoming  (bugün ve sonrası, en yakın önce)
export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event.find({ date: { $gte: todayStart() } }).sort({
      date: 1,
      time: 1,
    });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/:id
export async function getEventById(req, res, next) {
  // Geçersiz biçimdeki id'ler (ör. "yok") veritabanına hiç sorulmaz.
  if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return notFound(res);
    res.json(event);
  } catch (err) {
    next(err);
  }
}

// POST /events  (token gerekli)
export async function createEvent(req, res, next) {
  const { title, category, capacity, date, time, location, description } =
    req.body ?? {};

  if (!title || !category || !date) {
    return res.status(400).json({
      error: { message: "title, category and date are required" },
    });
  }

  try {
    // owner body'den değil token'dan: önce alanlar, en son owner yazılır.
    // Body'de "owner" olsa bile yukarıda alınmadığı için hiç kullanılmaz.
    const event = await Event.create({
      ...{ title, category, date, capacity, time, location, description },
      owner: req.user.id,
    });
    res.status(201).json(event);
  } catch (err) {
    if (isClientError(err)) {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

// PATCH /events/:id  (token gerekli, sadece sahibi; sadece gönderilen alanlar değişir)
export async function updateEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);

    // Önce bul, sonra sor: bu kimin?
    const existing = await Event.findById(req.params.id);
    if (!existing) return notFound(res);
    if (!isOwner(existing, req.user.id)) return forbidden(res);

    const body = req.body ?? {};
    if (Object.keys(body).length === 0) {
      return res.status(400).json({ error: { message: "Body is empty" } });
    }
    const korunan = Object.keys(body).filter((k) => KORUNAN_ALANLAR.includes(k));
    if (korunan.length > 0) {
      return res
        .status(400)
        .json({ error: { message: `${korunan.join(", ")} cannot be changed` } });
    }

    const event = await Event.findByIdAndUpdate(req.params.id, body, {
      returnDocument: "after", // güncellenmiş kaydı döndür
      runValidators: true, // şema kuralları burada da çalışsın
    });
    if (!event) return notFound(res); // bu arada silinmiş olabilir
    res.json(event);
  } catch (err) {
    if (isClientError(err)) {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

// DELETE /events/:id  (token gerekli, sadece sahibi; 204, gövde yok)
export async function deleteEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);

    const event = await Event.findById(req.params.id);
    if (!event) return notFound(res); // ikinci silme de buraya
    if (!isOwner(event, req.user.id)) return forbidden(res);

    await event.deleteOne();
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
