import jwt from "jsonwebtoken";
import mongoose from "mongoose";

function unauthorized(res, message) {
  return res.status(401).json({ error: { message } });
}

// Korumalı rotalardan önce çalışır: "Bu isteği gönderen kim?"
// Başarılıysa req.user = { id } yazar ve isteği controller'a geçirir.
export default function auth(req, res, next) {
  const header = req.headers.authorization;

  // Başlık yoksa ya da "Bearer " ile başlamıyorsa → 401
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return unauthorized(res, "Authorization header must be: Bearer <token>");
  }

  const token = header.slice("Bearer ".length).trim();

  try {
    // decode değil verify: imza, süre ve algoritma kontrol edilir.
    // Bozuk, başka secret'la imzalanmış ya da süresi dolmuş token hata fırlatır.
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
    if (!mongoose.isValidObjectId(payload.sub)) {
      return unauthorized(res, "Invalid token");
    }
    req.user = { id: payload.sub };
    next();
  } catch (err) {
    const message =
      err.name === "TokenExpiredError" ? "Token expired" : "Invalid token";
    return unauthorized(res, message);
  }
}
