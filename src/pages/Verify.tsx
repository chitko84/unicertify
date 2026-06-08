import { Search } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Card from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import SectionHeader from "../components/ui/SectionHeader";
import { formatDate, isSupabaseConfigured, logSupabaseError, requireSupabase } from "../lib/workflow";

type VerificationResult = {
  certificate_id: string;
  status: string;
  generated_at: string;
  participant_name: string | null;
  participant_email: string | null;
  participant_student_id: string | null;
  event_name: string | null;
  event_date: string | null;
};

export default function Verify() {
  const { certificateId: certificateIdParam } = useParams();
  const [certificateId, setCertificateId] = useState(certificateIdParam ?? "");
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [searched, setSearched] = useState(false);
  const [message, setMessage] = useState("");

  async function searchCertificate(nextCertificateId: string) {
    setMessage("");
    setResult(null);
    setSearched(true);

    const client = requireSupabase();
    const { data, error } = await client
      .rpc("verify_certificate", {
        p_certificate_id: nextCertificateId.trim().toUpperCase(),
      })
      .maybeSingle();

    if (error) {
      logSupabaseError("Verify certificate failed", error);
      setMessage(error.message);
      return;
    }

    setResult((data as VerificationResult | null) ?? null);
  }

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await searchCertificate(certificateId);
  }

  useEffect(() => {
    if (certificateIdParam && isSupabaseConfigured) {
      void searchCertificate(certificateIdParam);
    }
  }, [certificateIdParam]);

  if (!isSupabaseConfigured) {
    return (
      <section className="page-shell py-10">
        <EmptyState
          title="Connect Supabase to verify certificates"
          message="Run supabase/schema.sql and add your Supabase environment variables."
        />
      </section>
    );
  }

  return (
    <section className="page-shell py-10">
      <SectionHeader
        eyebrow="Public verification"
        title="Verify Certificate"
        description="Search a certificate ID and display its status."
      />
      <Card className="max-w-2xl">
        <form className="grid gap-5" onSubmit={handleSearch}>
          <label className="grid gap-2 text-base font-semibold text-ink">
            Certificate ID
            <input
              className="form-input uppercase"
              type="text"
              value={certificateId}
              onChange={(event) => setCertificateId(event.target.value)}
              placeholder="Example: UC-2026-0001"
              required
            />
          </label>
          <Button type="submit" className="sm:w-fit">
            <Search size={18} aria-hidden="true" />
            Check certificate
          </Button>
        </form>

        {message ? <p className="mt-6 rounded-lg bg-red-50 p-5 text-base text-red-700">{message}</p> : null}

        {result ? (
          <div className="mt-6 rounded-lg bg-surface p-5">
            <p className="text-sm font-semibold uppercase text-brand-700">Certificate found</p>
            <h2 className="mt-2 text-2xl font-bold text-ink">{result.certificate_id}</h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-semibold text-muted">Status</dt>
                <dd className="mt-1 text-lg font-semibold capitalize text-ink">{result.status}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-muted">Generated</dt>
                <dd className="mt-1 text-lg font-semibold text-ink">
                  {new Intl.DateTimeFormat("en", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  }).format(new Date(result.generated_at))}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-muted">Participant</dt>
                <dd className="mt-1 text-lg font-semibold text-ink">{result.participant_name ?? "Unknown"}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-muted">Event</dt>
                <dd className="mt-1 text-lg font-semibold text-ink">{result.event_name ?? "Unknown"}</dd>
              </div>
              {result.event_date ? (
                <div>
                  <dt className="text-sm font-semibold text-muted">Event date</dt>
                  <dd className="mt-1 text-lg font-semibold text-ink">{formatDate(result.event_date)}</dd>
                </div>
              ) : null}
            </dl>
          </div>
        ) : null}

        {searched && !result && !message ? (
          <div className="mt-6 rounded-lg bg-surface p-5 text-base leading-7 text-muted">
            No certificate found for that ID.
          </div>
        ) : null}
      </Card>
    </section>
  );
}
