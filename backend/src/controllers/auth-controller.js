import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user-model.js";

const SALT_ROUNDS = 10;
const MIN_PASSWORD_LENGTH = 6;
// Kullanıcı yok ve parola yanlış aynı mesajı verir: kimin kayıtlı olduğu sızmasın.
const INVALID_LOGIN = "Invalid email or password";

const isText = (v) => typeof v === "string" && v.trim() !== "";

function sendError(res, status, message) {
  return res.status(status).json({ error: { message } });
}

// POST /auth/register
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};

    if (!isText(name) || !isText(email) || !isText(password)) {
      return sendError(res, 400, "name, email and password are required");
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      return sendError(
        res,
        400,
        `password must be at least ${MIN_PASSWORD_LENGTH} characters`,
      );
    }

    const exists = await User.findOne({ email: email.trim().toLowerCase() });
    if (exists) return sendError(res, 409, "Email is already registered");

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({ name, email, passwordHash });

    res.status(201).json(user); // toJSON passwordHash'i siler
  } catch (err) {
    // Aynı anda iki kayıt isteği: unique index yakalar
    if (err.code === 11000) {
      return sendError(res, 409, "Email is already registered");
    }
    if (err.name === "ValidationError") return sendError(res, 400, err.message);
    next(err);
  }
}

// POST /auth/login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};

    if (!isText(email) || !isText(password)) {
      return sendError(res, 400, "email and password are required");
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) return sendError(res, 401, INVALID_LOGIN);

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return sendError(res, 401, INVALID_LOGIN);

    const token = jwt.sign(
      { sub: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN },
    );

    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// GET /auth/me  (önce auth middleware çalışır, req.user.id dolu gelir)
export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    // Token geçerli ama kullanıcı silinmiş → artık tanımıyoruz
    if (!user) return sendError(res, 401, "User no longer exists");
    res.json(user);
  } catch (err) {
    next(err);
  }
}
