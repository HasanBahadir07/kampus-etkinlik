import { useEffect, useState } from "react";
import { getHealth } from "../../api/health-service";

function Footer() {
  // null: henüz cevap yok, true: API ayakta, false: ulaşılamadı
  const [apiUp, setApiUp] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    getHealth()
      .then((h) => {
        if (!cancelled) setApiUp(h.status === "ok");
      })
      .catch(() => {
        if (!cancelled) setApiUp(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  let apiText = "API kontrol ediliyor…";
  if (apiUp === true) apiText = "API çalışıyor";
  else if (apiUp === false) apiText = "API'ye ulaşılamadı";

  return (
    <footer>
      <p>Hasan Bahadır Yıldız · 2311012017 · 2026</p>
      <p className="not" role="status">
        {apiText}
      </p>
    </footer>
  );
}

export default Footer;
