import { LogIn } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Card from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signIn(email.trim(), password);
      const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
      navigate(from && from.startsWith("/dashboard") ? from : "/dashboard", { replace: true });
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Unable to log in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page-shell flex min-h-[calc(100vh-8rem)] items-center justify-center py-10">
      <Card className="w-full max-w-md">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-ink">Log in</h1>
          <p className="mt-3 text-base leading-7 text-muted">Access your event workspace.</p>
        </div>
        <form className="grid gap-5" onSubmit={handleSubmit}>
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
              placeholder="Enter your password"
              required
            />
          </label>
          {error ? <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p> : null}
          <Button type="submit" className="mt-2" disabled={loading}>
            <LogIn size={18} aria-hidden="true" />
            {loading ? "Logging in..." : "Log in"}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-muted">
          New to UniCertify?{" "}
          <Link className="font-semibold text-brand-700 hover:text-brand-800" to="/register">
            Create an account
          </Link>
        </p>
      </Card>
    </section>
  );
}
