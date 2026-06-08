type CardProps = React.HTMLAttributes<HTMLDivElement>;

export default function Card({ className = "", ...props }: CardProps) {
  return (
    <div
      className={`rounded-lg border border-line bg-white p-6 shadow-soft ${className}`}
      {...props}
    />
  );
}
