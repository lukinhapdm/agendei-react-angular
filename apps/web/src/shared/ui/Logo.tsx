export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <img src="/favicon.svg" alt="" className="size-8 drop-shadow-md" />
      <span className="text-xl font-extrabold tracking-tight">
        Agend<span className="text-gradient">ei</span>
      </span>
    </span>
  );
}
