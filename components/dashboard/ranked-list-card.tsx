import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface RankedListItem {
  id: string;
  label: string;
  description: string;
  value: string;
  delta: string;
  href: string;
}

export function RankedListCard({
  title,
  description,
  items
}: {
  title: string;
  description: string;
  items: RankedListItem[];
}) {
  return (
    <Card className="h-full">
      <CardHeader className="space-y-3">
        <CardTitle className="text-2xl">{title}</CardTitle>
        <p className="text-sm leading-6 text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.map((item, index) => (
          <Link
            key={item.id}
            href={item.href}
            className="flex items-start gap-4 rounded-[1.35rem] border border-border/60 bg-white/70 p-4 transition-colors hover:bg-white"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/8 text-sm font-semibold text-primary">
              {index + 1}
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-4">
                <p className="truncate font-semibold text-slate-950">{item.label}</p>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </div>
              <p className="text-sm leading-6 text-muted-foreground">{item.description}</p>
            </div>
            <div className="hidden shrink-0 text-right sm:block">
              <p className="font-semibold text-slate-950">{item.value}</p>
              <p className="text-xs uppercase tracking-[0.16em] text-accent">{item.delta}</p>
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
