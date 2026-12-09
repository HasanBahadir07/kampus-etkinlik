import client from "./client";

export interface Health {
  status: string;
  time: string;
  student: string;
}

// GET /health  (sunucu ayakta mı?)
export async function getHealth(): Promise<Health> {
  const res = await client.get<Health>("/health");
  return res.data;
}
