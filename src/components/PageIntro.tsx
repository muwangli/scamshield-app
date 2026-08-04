export function PageIntro({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-6">
      <h1 className="display text-[2rem] font-bold leading-tight text-navy">{title}</h1>
      <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-muted">{subtitle}</p>
    </div>
  );
}
