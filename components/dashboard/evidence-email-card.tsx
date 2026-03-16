import { Mail, UserRound } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { EvidenceEmail } from "@/lib/types";
import { formatAsOfDate } from "@/lib/utils";

export function EvidenceEmailCard({ email }: { email: EvidenceEmail }) {
  return (
    <Card className="h-full">
      <CardContent className="space-y-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Evidence email
            </p>
            <h3 className="text-xl leading-tight">{email.subject}</h3>
          </div>
          <div className="rounded-full bg-secondary p-2 text-secondary-foreground">
            <Mail className="h-4 w-4" />
          </div>
        </div>
        <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
          <div className="rounded-2xl bg-secondary/60 p-3">
            <p className="text-xs uppercase tracking-[0.16em]">From</p>
            <p className="mt-2 text-foreground">{email.from}</p>
          </div>
          <div className="rounded-2xl bg-secondary/60 p-3">
            <p className="text-xs uppercase tracking-[0.16em]">Sent</p>
            <p className="mt-2 text-foreground">{formatAsOfDate(email.sentAt)}</p>
          </div>
        </div>
        <p className="text-sm leading-7 text-muted-foreground">{email.snippet}</p>
        <div className="rounded-[1.35rem] border border-border/60 bg-white/70 p-4 text-sm leading-6 text-foreground">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            <UserRound className="h-4 w-4" />
            Why this matters
          </div>
          {email.reason}
        </div>
      </CardContent>
    </Card>
  );
}
