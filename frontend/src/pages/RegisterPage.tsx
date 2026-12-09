import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/auth-service";
import { getErrorMessage, getErrorStatus } from "../api/client";
import { ErrorMessage } from "../components/common/Status";
import { useAuth } from "../context/AuthContext";

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  password2?: string;
}

function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    // 1. Alan kontrolleri
    const found: RegisterErrors = {};
    if (name.trim().length < 3) found.name = "Ad Soyad en az 3 karakter olmalı.";
    if (!email.includes("@")) found.email = "Geçerli bir e-posta girin.";
    if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
    if (password2 !== password) found.password2 = "Şifreler aynı değil.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // 2. Kayıt, ardından aynı bilgilerle giriş
    setSubmitting(true);
    setSubmitError("");
    try {
      await register({ name: name.trim(), email: email.trim(), password });
      await login(email.trim(), password);
      navigate("/admin");
    } catch (err) {
      setSubmitError(
        getErrorStatus(err) === 409
          ? "Bu e-posta zaten kayıtlı."
          : getErrorMessage(err)
      );
      setSubmitting(false);
    }
  }

  return (
    <>
      <h2 className="bolum-baslik">Kayıt Ol</h2>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <ErrorMessage message={submitError} />
        <div>
          <label htmlFor="name">Ad Soyad</label>
          <input
            id="name"
            name="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={errors.name ? true : undefined}
          />
          <span className="hata-metni">{errors.name}</span>
        </div>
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
        <div>
          <label htmlFor="password2">Şifre (tekrar)</label>
          <input
            id="password2"
            name="password2"
            type="password"
            value={password2}
            onChange={(e) => setPassword2(e.target.value)}
            aria-invalid={errors.password2 ? true : undefined}
          />
          <span className="hata-metni">{errors.password2}</span>
        </div>
        <button className="buton" type="submit" disabled={submitting}>
          {submitting ? "Kaydediliyor…" : "Kayıt ol"}
        </button>
        <p className="form-baglantilar">
          <Link to="/login">Zaten hesabın var mı? Giriş yap</Link>
        </p>
      </form>
    </>
  );
}

export default RegisterPage;
