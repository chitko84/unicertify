import { isSupabaseConfigured, supabase } from "./supabase";

export { isSupabaseConfigured };

export type EventRecord = {
  id: string;
  name: string;
  description: string | null;
  event_date: string;
  status: string;
  created_at: string;
};

export type ParticipantRecord = {
  id: string;
  event_id: string;
  name: string;
  email: string | null;
  student_id: string | null;
  created_at: string;
};

export type AttendanceStatus = "present" | "absent";

export type AttendanceRecord = {
  id: string;
  event_id: string;
  participant_id: string;
  status: AttendanceStatus;
  marked_at: string;
};

export type CertificateRecord = {
  id: string;
  event_id: string;
  participant_id: string;
  attendance_id: string | null;
  certificate_id: string;
  status: string;
  generated_at: string;
};

export type CertificateWithDetails = CertificateRecord & {
  events: Pick<EventRecord, "name" | "event_date"> | null;
  participants: Pick<ParticipantRecord, "name" | "email" | "student_id"> | null;
};

export function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
  }

  return supabase;
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export async function generateCertificateId(year = new Date().getFullYear()) {
  const client = requireSupabase();
  const prefix = `UC-${year}-`;

  const { data, error } = await client
    .from("certificates")
    .select("certificate_id")
    .like("certificate_id", `${prefix}%`)
    .order("certificate_id", { ascending: false })
    .limit(1);

  if (error) {
    throw error;
  }

  const latest = data?.[0]?.certificate_id as string | undefined;
  const latestNumber = latest ? Number(latest.replace(prefix, "")) : 0;
  const next = String(latestNumber + 1).padStart(4, "0");
  return `${prefix}${next}`;
}
