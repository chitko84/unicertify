import { Edit3, Plus, Save, Trash2, X } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import SectionHeader from "../components/ui/SectionHeader";
import { EventRecord, formatDate, isSupabaseConfigured, requireSupabase } from "../lib/workflow";

type EventForm = {
  name: string;
  description: string;
  event_date: string;
  status: string;
};

const emptyForm: EventForm = {
  name: "",
  description: "",
  event_date: "",
  status: "draft",
};

export default function Events() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [form, setForm] = useState<EventForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const selectedEvent = events.find((event) => event.id === selectedId) ?? events[0];

  async function loadEvents() {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const client = requireSupabase();
    const { data, error } = await client
      .from("events")
      .select("*")
      .order("event_date", { ascending: true });

    if (error) {
      setMessage(error.message);
    } else {
      setEvents((data ?? []) as EventRecord[]);
      setSelectedId((current) => current ?? data?.[0]?.id ?? null);
    }
    setLoading(false);
  }

  useEffect(() => {
    void loadEvents();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const client = requireSupabase();
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      event_date: form.event_date,
      status: form.status,
    };

    const request = editingId
      ? client.from("events").update(payload).eq("id", editingId)
      : client.from("events").insert(payload);

    const { error } = await request;
    if (error) {
      setMessage(error.message);
      return;
    }

    setForm(emptyForm);
    setEditingId(null);
    await loadEvents();
  }

  function startEdit(event: EventRecord) {
    setEditingId(event.id);
    setForm({
      name: event.name,
      description: event.description ?? "",
      event_date: event.event_date,
      status: event.status,
    });
  }

  async function deleteEvent(id: string) {
    const client = requireSupabase();
    const { error } = await client.from("events").delete().eq("id", id);
    if (error) {
      setMessage(error.message);
      return;
    }
    setSelectedId(null);
    await loadEvents();
  }

  if (!isSupabaseConfigured) {
    return (
      <EmptyState
        title="Connect Supabase to manage events"
        message="Add your Supabase URL and anon key, then run the schema in supabase/schema.sql."
      />
    );
  }

  return (
    <>
      <SectionHeader
        title="Create Event"
        description="Create, edit, delete, and view one event list for the certificate workflow."
      />

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <Card>
          <h2 className="text-xl font-bold text-ink">{editingId ? "Edit event" : "New event"}</h2>
          <form className="mt-5 grid gap-5" onSubmit={handleSubmit}>
            <label className="grid gap-2 text-base font-semibold text-ink">
              Event name
              <input
                className="form-input"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
              />
            </label>
            <label className="grid gap-2 text-base font-semibold text-ink">
              Date
              <input
                className="form-input"
                type="date"
                value={form.event_date}
                onChange={(event) => setForm({ ...form, event_date: event.target.value })}
                required
              />
            </label>
            <label className="grid gap-2 text-base font-semibold text-ink">
              Status
              <select
                className="form-input"
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value })}
              >
                <option value="draft">Draft</option>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>
            </label>
            <label className="grid gap-2 text-base font-semibold text-ink">
              Description
              <textarea
                className="form-input min-h-28 py-3"
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button type="submit">
                {editingId ? <Save size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
                {editingId ? "Save event" : "Create event"}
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

        <div className="grid gap-5">
          <Card>
            <h2 className="text-xl font-bold text-ink">Events</h2>
            {loading ? <p className="mt-4 text-muted">Loading events...</p> : null}
            {!loading && events.length === 0 ? (
              <p className="mt-4 rounded-lg bg-surface p-5 text-muted">No events yet. Create one to begin.</p>
            ) : null}
            <div className="mt-5 grid gap-4">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="flex flex-col gap-4 rounded-lg bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <button
                    type="button"
                    className="text-left"
                    onClick={() => setSelectedId(event.id)}
                  >
                    <span className="block text-xl font-bold text-ink">{event.name}</span>
                    <span className="mt-2 block text-base text-muted">{formatDate(event.event_date)}</span>
                  </button>
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-md bg-brand-50 px-3 py-2 text-sm font-semibold capitalize text-brand-800">
                      {event.status}
                    </span>
                    <Button type="button" variant="secondary" onClick={() => startEdit(event)}>
                      <Edit3 size={18} aria-hidden="true" />
                      Edit
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => deleteEvent(event.id)}>
                      <Trash2 size={18} aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {selectedEvent ? (
            <Card>
              <h2 className="text-xl font-bold text-ink">View event</h2>
              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg bg-surface p-4">
                  <dt className="text-sm font-semibold text-muted">Name</dt>
                  <dd className="mt-1 text-lg font-semibold text-ink">{selectedEvent.name}</dd>
                </div>
                <div className="rounded-lg bg-surface p-4">
                  <dt className="text-sm font-semibold text-muted">Date</dt>
                  <dd className="mt-1 text-lg font-semibold text-ink">{formatDate(selectedEvent.event_date)}</dd>
                </div>
                <div className="rounded-lg bg-surface p-4 sm:col-span-2">
                  <dt className="text-sm font-semibold text-muted">Description</dt>
                  <dd className="mt-1 text-base text-ink">{selectedEvent.description || "No description"}</dd>
                </div>
              </dl>
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}
