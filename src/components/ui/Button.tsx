import { Link, type LinkProps } from "react-router-dom";

type Variant = "primary" | "secondary" | "ghost";

const styles: Record<Variant, string> = {
  primary: "bg-brand-600 text-white shadow-sm hover:bg-brand-700",
  secondary: "border border-brand-200 bg-white text-brand-700 shadow-sm hover:bg-brand-50",
  ghost: "text-ink hover:bg-brand-50",
};

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

type ButtonLinkProps = LinkProps & {
  variant?: Variant;
};

const base =
  "inline-flex min-h-14 items-center justify-center gap-2 rounded-lg px-6 py-3 text-base font-semibold transition disabled:cursor-not-allowed disabled:opacity-60";

export function Button({ className = "", variant = "primary", ...props }: ButtonProps) {
  return <button className={`${base} ${styles[variant]} ${className}`} {...props} />;
}

export function ButtonLink({ className = "", variant = "primary", ...props }: ButtonLinkProps) {
  return <Link className={`${base} ${styles[variant]} ${className}`} {...props} />;
}
