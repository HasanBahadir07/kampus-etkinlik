import type { CampusEvent, EventPayload } from "../types/campus-event";
import client from "./client";

export interface EventQuery {
  search?: string;
  category?: string;
}

// GET /events?search=...&category=...  (süzmeyi backend yapar)
export async function getEvents(query: EventQuery = {}): Promise<CampusEvent[]> {
  const params: EventQuery = {};
  if (query.search?.trim()) params.search = query.search.trim();
  if (query.category) params.category = query.category;
  const res = await client.get<CampusEvent[]>("/events", { params });
  return res.data;
}

// GET /events/upcoming
export async function getUpcomingEvents(): Promise<CampusEvent[]> {
  const res = await client.get<CampusEvent[]>("/events/upcoming");
  return res.data;
}

// GET /events/:id
export async function getEventById(id: string): Promise<CampusEvent> {
  const res = await client.get<CampusEvent>(`/events/${id}`);
  return res.data;
}

// POST /events  (token interceptor'dan; owner'ı backend token'dan belirler)
export async function createEvent(payload: EventPayload): Promise<CampusEvent> {
  const res = await client.post<CampusEvent>("/events", payload);
  return res.data;
}

// PATCH /events/:id
export async function updateEvent(
  id: string,
  payload: EventPayload
): Promise<CampusEvent> {
  const res = await client.patch<CampusEvent>(`/events/${id}`, payload);
  return res.data;
}

// DELETE /events/:id  (204, gövde yok)
export async function deleteEvent(id: string): Promise<void> {
  await client.delete(`/events/${id}`);
}
