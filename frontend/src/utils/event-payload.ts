import type {
  CampusEvent,
  Category,
  EventFormData,
  EventPayload,
} from "../types/campus-event";
import { apiToInputDate, inputToApiDate } from "./format-date";

// Form → API gövdesi: kontenjan sayıya, tarih GG-AA-YYYY'ye. owner gönderilmez.
export function toPayload(data: EventFormData): EventPayload {
  return {
    title: data.title.trim(),
    category: data.category as Category,
    capacity: Number(data.capacity),
    date: inputToApiDate(data.date),
    time: data.time,
    location: data.location.trim(),
    description: data.description.trim(),
  };
}

// API etkinliği → düzenleme formunun başlangıç değerleri
export function toFormData(event: CampusEvent): EventFormData {
  return {
    title: event.title,
    category: event.category,
    capacity: String(event.capacity),
    date: apiToInputDate(event.date),
    time: event.time,
    location: event.location,
    description: event.description,
  };
}
