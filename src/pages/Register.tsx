import { UserPlus } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Card from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signUp(fullName.trim(), email.trim(), password);
      navigate("/dashboard", { replace: true });
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Unable to create account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page-shell flex min-h-[calc(100vh-8rem)] items-center justify-center py-10">
      <Card className="w-full max-w-lg">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-ink">Create account</h1>
          <p className="mt-3 text-base leading-7 text-muted">
            Start a workspace for your club, faculty team, or event committee.
          </p>
        </div>
        <form className="grid gap-5" onSubmit={handleSubmit}>
          <label className="grid gap-2 text-base font-semibold text-ink">
            Full name
            <input
              className="form-input"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Your name"
              required
            />
          </label>
          <label className="grid gap-2 text-base font-semibold text-ink">
            Email
            <input
              className="form-input"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@university.edu"
              required
            />
          </label>
          <label className="grid gap-2 text-base font-semibold text-ink">
            Password
            <input
              className="form-input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Create a password"
              required
              minLength={6}
            />
          </label>
          {error ? <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p> : null}
          <Button type="submit" className="mt-2" disabled={loading}>
            <UserPlus size={18} aria-hidden="true" />
            {loading ? "Creating account..." : "Create account"}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link className="font-semibold text-brand-700 hover:text-brand-800" to="/login">
            Log in
          </Link>
        </p>
      </Card>
    </section>
  );
}
