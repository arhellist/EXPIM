type Props = {
  title: string;
  hint?: string;
};

export function StubSection({ title, hint }: Props) {
  return (
    <div className="rounded-expim border border-expim-border bg-expim-card p-6 backdrop-blur">
      <h1 className="font-display text-2xl font-semibold text-white">{title}</h1>
      <p className="mt-2 text-expim-text-secondary">
        {hint ?? 'Раздел подключается в следующих итерациях D08–D10.'}
      </p>
    </div>
  );
}