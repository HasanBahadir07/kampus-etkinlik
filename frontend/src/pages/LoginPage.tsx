import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage, getErrorStatus } from "../api/client";
import { ErrorMessage } from "../components/common/Status";
import { useAuth } from "../context/AuthContext";

interface LoginErrors {
  email?: string;
  password?: string;
}

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    // 1. Vizedeki alan kontrolleri
    const found: LoginErrors = {};
    if (!email.includes("@")) found.email = "Geçerli bir e-posta girin.";
    if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // 2. API'ye git
    setSubmitting(true);
    setSubmitError("");
    try {
      await login(email.trim(), password);
      navigate("/admin");
    } catch (err) {
      // Hangisinin yanlış olduğu söylenmez
      setSubmitError(
        getErrorStatus(err) === 401
          ? "E-posta ya da şifre hatalı."
          : getErrorMessage(err)
      );
      setSubmitting(false);
    }
  }

  return (
    <>
      <h2 className="bolum-baslik">Giriş Yap</h2>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <ErrorMessage message={submitError} />
        <div>
          <label htmlFor="email">E-posta</label>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={errors.email ? true : undefined}
          />
          <span className="hata-metni">{errors.email}</span>
        </div>
        <div>
          <label htmlFor="password">Şifre</label>
          <input
            id="password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={errors.password ? true : undefined}
          />
          <span className="hata-metni">{errors.password}</span>
        </div>
        <button className="buton" type="submit" disabled={submitting}>
          {submitting ? "Giriş yapılıyor…" : "Giriş yap"}
        </button>
        <p className="form-baglantilar">
          <Link to="/forgot-password">Şifremi unuttum</Link>
          <Link to="/register">Kayıt ol</Link>
        </p>
      </form>
    </>
  );
}

export default LoginPage;
