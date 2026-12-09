// Veri gösteren sayfaların ortak durum yazıları

export function Loading() {
  return (
    <p className="sonuc" role="status">
      Yükleniyor…
    </p>
  );
}

export function ErrorMessage({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p className="mesaj mesaj-hata" role="alert">
      {message}
    </p>
  );
}
