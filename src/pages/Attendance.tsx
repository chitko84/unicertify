import { CheckCircle2, Search, XCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import SectionHeader from "../components/ui/SectionHeader";
import {
  AttendanceRecord,
  AttendanceStatus,
  EventRecord,
  ParticipantRecord,
  formatDate,
  isSupabaseConfigured,
  requireSupabase,
} from "../lib/workflow";

type AttendanceFilter = "all" | "present" | "absent" | "not-marked";

const filters: Array<{ key: AttendanceFilter; label: string }> = [
  { key: "all", label: "All" },
  { key: "present", label: "Present" },
  { key: "absent", label: "Absent" },
  { key: "not-marked", label: "Not Marked" },
];

export default function Attendance() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [eventId, setEventId] = useState("");
  const [participants, setParticipants] = useState<ParticipantRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<AttendanceFilter>("all");
  const [search, setSearch] = useState("");
  const [busyParticipantId, setBusyParticipantId] = useState<string | null>(null);

  async function loadEvents() {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    const client = requireSupabase();
    const { data, error } = await client.from("events").select("*").order("event_date", { ascending: true });

    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }

    const nextEvents = (data ?? []) as EventRecord[];
    setEvents(nextEvents);
    setEventId((current) => current || nextEvents[0]?.id || "");
    setLoading(false);
  }

  async function loadWorkflowData(currentEventId: string) {
    if (!currentEventId) {
      setParticipants([]);
      setAttendance([]);
      return;
    }

    const client = requireSupabase();
    const [participantsResult, attendanceResult] = await Promise.all([
      client.from("participants").select("*").eq("event_id", currentEventId).order("created_at", { ascending: true }),
      client.from("attendance").select("*").eq("event_id", currentEventId),
    ]);

    if (participantsResult.error) {
      setMessage(participantsResult.error.message);
    } else {
      setParticipants((participantsResult.data ?? []) as ParticipantRecord[]);
    }

    if (attendanceResult.error) {
      setMessage(attendanceResult.error.message);
    } else {
      setAttendance((attendanceResult.data ?? []) as AttendanceRecord[]);
    }
  }

  useEffect(() => {
    void loadEvents();
  }, []);

  useEffect(() => {
    if (eventId) {
      void loadWorkflowData(eventId);
    }
  }, [eventId]);

  const attendanceByParticipant = useMemo(() => {
    const map = new Map<string, AttendanceRecord>();
    attendance.forEach((record) => map.set(record.participant_id, record));
    return map;
  }, [attendance]);

  const filteredParticipants = useMemo(() => {
    const query = search.trim().toLowerCase();

    return participants
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .filter((participant) => {
        const record = attendanceByParticipant.get(participant.id);
        const status = record?.status ?? "not-marked";

        if (selectedFilter !== "all" && status !== selectedFilter) {
          return false;
        }

        if (!query) {
          return true;
        }

        const name = participant.name.toLowerCase();
        const studentId = (participant.student_id ?? "").toLowerCase();
        return name.includes(query) || studentId.includes(query);
      });
  }, [attendanceByParticipant, participants, search, selectedFilter]);

  const counts = useMemo(() => {
    const totals = {
      all: participants.length,
      present: 0,
      absent: 0,
      "not-marked": 0,
    };

    participants.forEach((participant) => {
      const status = attendanceByParticipant.get(participant.id)?.status;
      if (status === "present") {
        totals.present += 1;
      } else if (status === "absent") {
        totals.absent += 1;
      } else {
        totals["not-marked"] += 1;
      }
    });

    return totals;
  }, [attendanceByParticipant, participants]);

  async function markAttendance(participantId: string, status: AttendanceStatus) {
    setMessage("");
    setBusyParticipantId(participantId);
    const client = requireSupabase();
    const { error } = await client.from("attendance").upsert(
      {
        event_id: eventId,
        participant_id: participantId,
        status,
        marked_at: new Date().toISOString(),
      },
      { onConflict: "event_id,participant_id" },
    );

    if (error) {
      setMessage(error.message);
      setBusyParticipantId(null);
      return;
    }

    await loadWorkflowData(eventId);
    setBusyParticipantId(null);
  }

  if (!isSupabaseConfigured) {
    return (
      <EmptyState
        title="Connect Supabase to mark attendance"
        message="Run supabase/schema.sql and add your Supabase environment variables."
      />
    );
  }

  return (
    <>
      <SectionHeader
        title="Mark Attendance"
        description="Filter participants, search by name or student ID, and mark them present or absent."
      />

      <Card className="mb-6">
        <label className="grid gap-2 text-base font-semibold text-ink">
          Event
          <select className="form-input" value={eventId} onChange={(event) => setEventId(event.target.value)}>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name} - {formatDate(event.event_date)}
              </option>
            ))}
          </select>
        </label>
      </Card>

      <Card className="mb-6">
        <label className="grid gap-2 text-base font-semibold text-ink">
          Search participant
          <div className="relative">
            <Search
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              className="form-input pl-11"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or student ID"
            />
          </div>
        </label>
      </Card>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {filters.map((filter) => {
          const active = selectedFilter === filter.key;
          const count = counts[filter.key];

          return (
            <Button
              key={filter.key}
              type="button"
              variant={active ? "primary" : "secondary"}
              className="w-full justify-between px-4"
              onClick={() => setSelectedFilter(filter.key)}
            >
              <span>{filter.label}</span>
              <span className={`rounded-full px-2 py-1 text-xs font-bold ${active ? "bg-white/20" : "bg-brand-50 text-brand-700"}`}>
                {count}
              </span>
            </Button>
          );
        })}
      </div>

      {loading ? <p className="text-muted">Loading attendance...</p> : null}
      {!loading && events.length === 0 ? (
        <EmptyState title="Create an event first" message="Attendance belongs to an event." />
      ) : (
        <Card>
          {participants.length === 0 ? (
            <p className="rounded-lg bg-surface p-5 text-muted">Add participants before marking attendance.</p>
          ) : null}
          {filteredParticipants.length === 0 ? (
            <p className="rounded-lg bg-surface p-5 text-muted">No participants match this filter.</p>
          ) : null}
          <div className="grid gap-4">
            {filteredParticipants.map((participant) => {
              const status = attendanceByParticipant.get(participant.id)?.status;
              const isBusy = busyParticipantId === participant.id;

              return (
                <div
                  key={participant.id}
                  className="flex flex-col gap-4 rounded-lg bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-xl font-bold text-ink">{participant.name}</p>
                    <p className="mt-2 text-base text-muted">
                      {participant.student_id ? `Student ID: ${participant.student_id}` : "No student ID"}
                    </p>
                    <p className="mt-1 text-sm font-semibold capitalize text-muted">{status ?? "Not marked"}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant={status === "present" ? "primary" : "secondary"}
                      disabled={isBusy}
                      onClick={() => markAttendance(participant.id, "present")}
                    >
                      <CheckCircle2 size={18} aria-hidden="true" />
                      Mark Present
                    </Button>
                    <Button
                      type="button"
                      variant={status === "absent" ? "primary" : "secondary"}
                      disabled={isBusy}
                      onClick={() => markAttendance(participant.id, "absent")}
                    >
                      <XCircle size={18} aria-hidden="true" />
                      Mark Absent
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
          {message ? <p className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">{message}</p> : null}
        </Card>
      )}
    </>
  );
}
