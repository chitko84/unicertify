import { Edit3, Plus, Save, Trash2, UserPlus, X } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import SectionHeader from "../components/ui/SectionHeader";
import { EventRecord, ParticipantRecord, formatDate, isSupabaseConfigured, requireSupabase } from "../lib/workflow";

type ParticipantForm = {
  name: string;
  email: string;
  student_id: string;
};

const emptyForm: ParticipantForm = {
  name: "",
  email: "",
  student_id: "",
};

export default function Participants() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [eventId, setEventId] = useState("");
  const [participants, setParticipants] = useState<ParticipantRecord[]>([]);
  const [form, setForm] = useState<ParticipantForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const selectedEvent = events.find((event) => event.id === eventId);

  async function loadEvents() {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    const client = requireSupabase();
    const { data, error } = await client
      .from("events")
      .select("*")
      .order("event_date", { ascending: true });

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

  async function loadParticipants(currentEventId: string) {
    if (!currentEventId) {
      setParticipants([]);
      return;
    }

    const client = requireSupabase();
    const { data, error } = await client
      .from("participants")
      .select("*")
      .eq("event_id", currentEventId)
      .order("created_at", { ascending: true });

    if (error) {
      setMessage(error.message);
    } else {
      setParticipants((data ?? []) as ParticipantRecord[]);
    }
  }

  useEffect(() => {
    void loadEvents();
  }, []);

  useEffect(() => {
    if (eventId) {
      void loadParticipants(eventId);
    }
  }, [eventId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!eventId) {
      setMessage("Create an event before adding participants.");
      return;
    }

    const client = requireSupabase();
    const payload = {
      event_id: eventId,
      name: form.name.trim(),
      email: form.email.trim(),
      student_id: form.student_id.trim(),
    };

    const request = editingId
      ? client.from("participants").update(payload).eq("id", editingId)
      : client.from("participants").insert(payload);

    const { error } = await request;
    if (error) {
      setMessage(error.message);
      return;
    }

    setForm(emptyForm);
    setEditingId(null);
    await loadParticipants(eventId);
  }

  function startEdit(participant: ParticipantRecord) {
    setEditingId(participant.id);
    setForm({
      name: participant.name,
      email: participant.email ?? "",
      student_id: participant.student_id ?? "",
    });
  }

  async function deleteParticipant(id: string) {
    const client = requireSupabase();
    const { error } = await client.from("participants").delete().eq("id", id);
    if (error) {
      setMessage(error.message);
      return;
    }
    await loadParticipants(eventId);
  }

  if (!isSupabaseConfigured) {
    return (
      <EmptyState
        icon={<UserPlus size={28} aria-hidden="true" />}
        title="Connect Supabase to add participants"
        message="Run supabase/schema.sql and add your Supabase environment variables."
      />
    );
  }

  return (
    <>
      <SectionHeader
        title="Add Participants"
        description="Add, edit, and delete participants for one event."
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

      {loading ? <p className="text-muted">Loading participants...</p> : null}
      {!loading && events.length === 0 ? (
        <EmptyState title="Create an event first" message="Participants belong to an event. Create one before adding names." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          <Card>
            <h2 className="text-xl font-bold text-ink">{editingId ? "Edit participant" : "New participant"}</h2>
            <form className="mt-5 grid gap-5" onSubmit={handleSubmit}>
              <label className="grid gap-2 text-base font-semibold text-ink">
                Full name
                <input
                  className="form-input"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  required
                />
              </label>
              <label className="grid gap-2 text-base font-semibold text-ink">
                Email
                <input
                  className="form-input"
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                />
              </label>
              <label className="grid gap-2 text-base font-semibold text-ink">
                Student ID
                <input
                  className="form-input"
                  value={form.student_id}
                  onChange={(event) => setForm({ ...form, student_id: event.target.value })}
                />
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button type="submit">
                  {editingId ? <Save size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
                  {editingId ? "Save participant" : "Add participant"}
                </Button>
                {editingId ? (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setEditingId(null);
                      setForm(emptyForm);
                    }}
                  >
                    <X size={18} aria-hidden="true" />
                    Cancel
                  </Button>
                ) : null}
              </div>
            </form>
            {message ? <p className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">{message}</p> : null}
          </Card>

          <Card>
            <h2 className="text-xl font-bold text-ink">{selectedEvent?.name ?? "Participants"}</h2>
            {participants.length === 0 ? (
              <p className="mt-4 rounded-lg bg-surface p-5 text-muted">No participants yet.</p>
            ) : null}
            <div className="mt-5 grid gap-4">
              {participants.map((participant) => (
                <div
                  key={participant.id}
                  className="flex flex-col gap-4 rounded-lg bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-xl font-bold text-ink">{participant.name}</p>
                    <p className="mt-2 text-base text-muted">
                      {[participant.student_id, participant.email].filter(Boolean).join(" | ") || "No details"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="secondary" onClick={() => startEdit(participant)}>
                      <Edit3 size={18} aria-hidden="true" />
                      Edit
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => deleteParticipant(participant.id)}>
                      <Trash2 size={18} aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </>
  );
}
