import { AnimatedDomi } from "@/components/brand/animated-domi";

type DomiProtectPanelProps = {
  title: string;
  body: string;
};

export function DomiProtectPanel({ title, body }: DomiProtectPanelProps) {
  return (
    <section className="flex flex-col items-center gap-2.5 rounded-[20px] bg-[#e6f1e8] p-[23px] text-center">
      <div className="flex h-[108px] w-[132px] items-center justify-center overflow-visible">
        <AnimatedDomi className="origin-center scale-[1.35]" />
      </div>
      <div className="flex w-full flex-col gap-1.5 text-left">
        <h2 className="font-display text-2xl font-semibold leading-[27px] text-forest">{title}</h2>
        <p className="font-sans text-[15px] leading-[21px] text-muted">{body}</p>
      </div>
    </section>
  );
}
