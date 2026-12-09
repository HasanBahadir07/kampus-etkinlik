export type Category = "Seminer" | "Atölye" | "Söyleşi" | "Yarışma";

export const CATEGORIES: Category[] = ["Seminer", "Atölye", "Söyleşi", "Yarışma"];

// API'den gelen etkinlik
export interface CampusEvent {
  _id: string; // MongoDB kimliği
  title: string;
  category: Category;
  capacity: number;
  date: string; // GG-AA-YYYY (API biçimi)
  time: string; // SS:DD
  location: string;
  description: string;
  owner: string; // oluşturan kullanıcının _id'si
}

// API'ye giden gövde: owner yok (backend token'dan belirler), tarih GG-AA-YYYY
export interface EventPayload {
  title: string;
  category: Category;
  capacity: number;
  date: string;
  time: string;
  location: string;
  description: string;
}

// Formdaki değerler: input hep metin verdiği için capacity string, tarih YYYY-AA-GG
export interface EventFormData {
  title: string;
  category: Category | "";
  capacity: string;
  date: string;
  time: string;
  location: string;
  description: string;
}

// Her alana en fazla bir hata mesajı
export type EventFormErrors = Partial<Record<keyof EventFormData, string>>;
