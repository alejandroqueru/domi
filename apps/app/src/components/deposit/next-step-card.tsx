type NextStepCardProps = {
  title: string;
  body: string;
};

export function NextStepCard({ title, body }: NextStepCardProps) {
  return (
    <section className="flex gap-2.5 rounded-2xl border border-line bg-white p-[17px]">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-mist text-signature">
        <span aria-hidden className="text-sm">
          🔑
        </span>
      </div>
      <div className="min-w-0">
        <p className="font-mono text-[10px] font-medium text-signature">SIGUIENTE PASO</p>
        <p className="font-sans text-base font-semibold text-forest">{title}</p>
        <p className="mt-0.5 font-sans text-[13px] leading-[18px] text-muted">{body}</p>
      </div>
    </section>
  );
}
