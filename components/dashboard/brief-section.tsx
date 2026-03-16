import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function BriefSection({
  title,
  description,
  featured = false,
  children
}: {
  title: string;
  description: string;
  featured?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Card
      className={cn(
        "overflow-hidden",
        featured ? "border-primary/20 bg-primary text-primary-foreground" : ""
      )}
    >
      <CardHeader className="space-y-3">
        <CardTitle className={cn("text-2xl", featured ? "text-white" : "")}>
          {title}
        </CardTitle>
        <p
          className={cn(
            "max-w-3xl text-sm leading-6",
            featured ? "text-primary-foreground/80" : "text-muted-foreground"
          )}
        >
          {description}
        </p>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
