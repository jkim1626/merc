import { Badge } from "@/components/ui/badge";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}) {
  return (
    <section className="grid gap-6 rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-panel backdrop-blur-sm lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
      <div className="space-y-4">
        <Badge variant="outline" className="w-fit bg-white/80 text-accent">
          {eyebrow}
        </Badge>
        <div className="space-y-3">
          <h1 className="max-w-4xl text-balance text-4xl leading-tight sm:text-[3.35rem]">
            {title}
          </h1>
          <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            {subtitle}
          </p>
        </div>
      </div>
      {actions ? <div className="lg:justify-self-end">{actions}</div> : null}
    </section>
  );
}
