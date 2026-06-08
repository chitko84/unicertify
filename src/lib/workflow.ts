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

export function isDuplicateCertificateError(error: unknown) {
  if (!error || typeof error !== "object") {
    return false;
  }

  const candidate = error as { status?: number; code?: string; message?: string };
  const message = candidate.message?.toLowerCase() ?? "";

  return (
    candidate.status === 409 ||
    candidate.code === "23505" ||
    message.includes("duplicate key") ||
    message.includes("already exists")
  );
}

export async function getCertificateRecord(eventId: string, participantId: string) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("certificates")
    .select("*")
    .eq("event_id", eventId)
    .eq("participant_id", participantId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return (data ?? null) as CertificateRecord | null;
}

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
    .like("certificate_id", `${prefix}%`);

  if (error) {
    throw error;
  }

  const latestNumber = (data ?? []).reduce((highest, row) => {
    const current = typeof row.certificate_id === "string" ? row.certificate_id : "";
    if (!current.startsWith(prefix)) {
      return highest;
    }

    const numericPart = Number(current.slice(prefix.length));
    if (!Number.isFinite(numericPart)) {
      return highest;
    }

    return Math.max(highest, numericPart);
  }, 0);

  const next = String(latestNumber + 1).padStart(4, "0");
  return `${prefix}${next}`;
}
