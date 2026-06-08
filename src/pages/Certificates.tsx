import { FileDown } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import SectionHeader from "../components/ui/SectionHeader";
import {
  AttendanceRecord,
  CertificateRecord,
  EventRecord,
  ParticipantRecord,
  generateCertificateId,
  isSupabaseConfigured,
  requireSupabase,
} from "../lib/workflow";

type PresentParticipant = ParticipantRecord & {
  attendance_id: string;
  certificate: CertificateRecord | undefined;
};

const logoUrl = new URL("../assets/branding/uni_cerify_logo.png", import.meta.url).href;

function formatSafeDate(value?: string | null) {
  if (!value) return new Date().toLocaleDateString();

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return new Date().toLocaleDateString();
  }

  return date.toLocaleDateString();
}

function formatEventDate(value?: string | null) {
  if (!value) return "Date not specified";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Date not specified";
  }

  return date.toLocaleDateString();
}

function fileNameFor(certificateId: string) {
  return `${certificateId}.pdf`;
}

async function downloadPdf(bytes: Uint8Array, certificateId: string) {
  const safeBytes = new Uint8Array(bytes);
  const blob = new Blob([safeBytes.buffer as ArrayBuffer], {
    type: "application/pdf",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileNameFor(certificateId);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function buildCertificatePdf(data: {
  certificateId: string;
  participantName: string;
  eventName: string;
  eventDate: string;
  issueDate: string;
}) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([842, 595]);
  const { width, height } = page.getSize();

  const fontRegular = await pdf.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const logoResponse = await fetch(logoUrl);
  const logoBuffer = await logoResponse.arrayBuffer();
  const logoBytes = new Uint8Array(logoBuffer);
  const logo = await pdf.embedPng(logoBytes);

  const centerText = (
    text: string,
    size: number,
    font = fontRegular,
    y: number,
    color = rgb(0.09, 0.13, 0.22),
  ) => {
    const textWidth = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: (width - textWidth) / 2,
      y,
      size,
      font,
      color,
    });
  };

  page.drawRectangle({
    x: 24,
    y: 24,
    width: width - 48,
    height: height - 48,
    borderColor: rgb(0.15, 0.39, 0.92),
    borderWidth: 2,
  });

  page.drawRectangle({
    x: 24,
    y: height - 120,
    width: width - 48,
    height: 96,
    color: rgb(0.15, 0.39, 0.92),
  });

  const logoDims = logo.scaleToFit(64, 64);
  page.drawImage(logo, {
    x: 48,
    y: height - 96,
    width: logoDims.width,
    height: logoDims.height,
  });

  page.drawText("UniCertify", {
    x: 124,
    y: height - 62,
    size: 22,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  centerText("Certificate of Participation", 26, fontBold, 410);

  centerText("This is proudly presented to", 14, fontRegular, 374, rgb(0.39, 0.46, 0.54));

  centerText(data.participantName, 24, fontBold, 322);

  centerText("for successfully participating in", 14, fontRegular, 278, rgb(0.39, 0.46, 0.54));

  centerText(data.eventName, 22, fontBold, 242, rgb(0.15, 0.39, 0.92));

  centerText(`Event date: ${data.eventDate}`, 12, fontRegular, 214, rgb(0.39, 0.46, 0.54));

  centerText(`Issued on ${data.issueDate}`, 14, fontRegular, 182);

  centerText(`Certificate ID: ${data.certificateId}`, 14, fontBold, 150);

  centerText(`Verification URL: /verify/${data.certificateId}`, 12, fontRegular, 122, rgb(0.39, 0.46, 0.54));

  centerText("Verified by UniCertify", 14, fontBold, 82, rgb(0.15, 0.39, 0.92));

  return pdf.save();
}

export default function Certificates() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [eventId, setEventId] = useState("");
  const [participants, setParticipants] = useState<ParticipantRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [busyParticipantId, setBusyParticipantId] = useState<string | null>(null);

  const presentParticipants = useMemo<PresentParticipant[]>(() => {
    return participants
      .map((participant) => {
        const attendanceRecord = attendance.find(
          (record) => record.participant_id === participant.id && record.status === "present",
        );
        if (!attendanceRecord) {
          return null;
        }

        return {
          ...participant,
          attendance_id: attendanceRecord.id,
          certificate: certificates.find((record) => record.participant_id === participant.id),
        };
      })
      .filter((participant): participant is PresentParticipant => participant !== null);
  }, [attendance, certificates, participants]);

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
      setCertificates([]);
      return;
    }

    const client = requireSupabase();
    const [participantsResult, attendanceResult, certificatesResult] = await Promise.all([
      client.from("participants").select("*").eq("event_id", currentEventId).order("created_at", { ascending: true }),
      client.from("attendance").select("*").eq("event_id", currentEventId),
      client.from("certificates").select("*").eq("event_id", currentEventId).order("generated_at", { ascending: true }),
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

    if (certificatesResult.error) {
      setMessage(certificatesResult.error.message);
    } else {
      setCertificates((certificatesResult.data ?? []) as CertificateRecord[]);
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

  async function ensureCertificateRecord(participant: PresentParticipant) {
    if (participant.certificate) {
      return participant.certificate;
    }

    const client = requireSupabase();
    const certificateId = await generateCertificateId();
    const { data, error } = await client
      .from("certificates")
      .insert({
        event_id: eventId,
        participant_id: participant.id,
        attendance_id: participant.attendance_id,
        certificate_id: certificateId,
        status: "generated",
      })
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    await loadWorkflowData(eventId);
    return data as CertificateRecord;
  }

  async function generatePdf(participant: PresentParticipant) {
    setMessage("");
    setBusyParticipantId(participant.id);

    try {
      if (!participant.id || !participant.name) {
        setMessage("Participant details are missing. Please check this participant record.");
        return;
      }

      const certificate = await ensureCertificateRecord(participant);
      if (!certificate.certificate_id) {
        setMessage("Certificate details are missing. Please try generating the certificate again.");
        return;
      }

      const selectedEvent = events.find((event) => event.id === eventId);
      const issueDate = formatSafeDate(certificate.generated_at);
      const bytes = await buildCertificatePdf({
        certificateId: certificate.certificate_id,
        participantName: participant.name,
        eventName: selectedEvent?.name ?? "UniCertify Event",
        eventDate: formatEventDate(selectedEvent?.event_date),
        issueDate,
      });
      await downloadPdf(bytes, certificate.certificate_id);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to generate the PDF.");
    } finally {
      setBusyParticipantId(null);
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <EmptyState
        title="Connect Supabase to generate certificates"
        message="Run supabase/schema.sql and add your Supabase environment variables."
      />
    );
  }

  return (
    <>
      <SectionHeader
        title="Generate Certificates"
        description="Generate a certificate record and downloadable PDF for participants marked present."
      />

      <Card className="mb-6">
        <label className="grid gap-2 text-base font-semibold text-ink">
          Event
          <select className="form-input" value={eventId} onChange={(event) => setEventId(event.target.value)}>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name} - {formatEventDate(event.event_date)}
              </option>
            ))}
          </select>
        </label>
      </Card>

      {loading ? <p className="text-muted">Loading certificates...</p> : null}
      {!loading && events.length === 0 ? (
        <EmptyState title="Create an event first" message="Certificates belong to an event." />
      ) : (
        <Card>
          {presentParticipants.length === 0 ? (
            <p className="rounded-lg bg-surface p-5 text-muted">
              Mark participants present before generating certificates.
            </p>
          ) : null}
          <div className="grid gap-4">
            {presentParticipants.map((participant) => (
              <div
                key={participant.id}
                className="flex flex-col gap-4 rounded-lg bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-xl font-bold text-ink">{participant.name}</p>
                  <p className="mt-2 text-base text-muted">
                    {participant.certificate
                      ? `${participant.certificate.certificate_id} - ${participant.certificate.status}`
                      : "Ready to generate"}
                  </p>
                </div>
                <Button
                  type="button"
                  variant={participant.certificate ? "secondary" : "primary"}
                  disabled={busyParticipantId === participant.id}
                  onClick={() => generatePdf(participant)}
                >
                  <FileDown size={18} aria-hidden="true" />
                  {busyParticipantId === participant.id
                    ? "Generating..."
                    : participant.certificate
                      ? "Generate PDF"
                      : "Generate PDF"}
                </Button>
              </div>
            ))}
          </div>
          {message ? <p className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">{message}</p> : null}
        </Card>
      )}
    </>
  );
}
