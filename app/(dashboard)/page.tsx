import { getBrief } from "@/lib/api";
import { readDashboardQuery, type DashboardSearchParams } from "@/lib/window";
import { PageHeader } from "@/components/dashboard/page-header";
import { WindowControls } from "@/components/dashboard/window-controls";
import { BriefSection } from "@/components/dashboard/brief-section";
import { BriefBulletCard } from "@/components/dashboard/brief-bullet-card";
import { RecommendedActionCard } from "@/components/dashboard/recommended-action-card";
import { EmptyState } from "@/components/shared/empty-state";

interface OverviewPageProps {
  searchParams?: DashboardSearchParams;
}

export default async function OverviewPage({ searchParams }: OverviewPageProps) {
  const query = readDashboardQuery(searchParams);
  const brief = await getBrief(query);
  const activeQuery = { window: brief.meta.window, asOf: brief.meta.asOf };

  const hasAnyBriefContent =
    brief.companyHealth.length > 0 ||
    brief.whatChanged.length > 0 ||
    brief.recommendedActions.length > 0;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Executive brief"
        title="The fastest way to understand what matters this morning."
        subtitle="Company health, what changed, and the actions most likely to improve operating tempo."
        actions={
          <WindowControls
            windowValue={brief.meta.window}
            asOf={brief.meta.asOf}
          />
        }
      />

      {hasAnyBriefContent ? (
        <>
          <BriefSection
            title="Company Health"
            description="The current operating state of the company, expressed as conclusions rather than dashboards."
          >
            {brief.companyHealth.length > 0 ? (
              <div className="space-y-4">
                {brief.companyHealth.map((bullet) => (
                  <BriefBulletCard
                    key={bullet.id}
                    bullet={bullet}
                    query={activeQuery}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No company-health bullets yet"
                description="This section will populate once the brief pipeline returns health signals for the selected window."
              />
            )}
          </BriefSection>

          <BriefSection
            title="What Changed"
            description="The shifts versus the prior equivalent window that matter most right now."
          >
            {brief.whatChanged.length > 0 ? (
              <div className="space-y-4">
                {brief.whatChanged.map((bullet) => (
                  <BriefBulletCard
                    key={bullet.id}
                    bullet={bullet}
                    query={activeQuery}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No change bullets yet"
                description="This section will populate once the system can compare the current window against the prior equivalent window."
              />
            )}
          </BriefSection>

          <BriefSection
            title="Recommended Actions"
            description="Practical executive moves suggested by the current signal set."
            featured
          >
            {brief.recommendedActions.length > 0 ? (
              <div className="space-y-4">
                {brief.recommendedActions.map((action, index) => (
                  <RecommendedActionCard
                    key={action.id}
                    action={action}
                    query={activeQuery}
                    featured={index === 0}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No recommended actions yet"
                description="This section will populate once the brief pipeline returns structured actions for the selected window."
              />
            )}
          </BriefSection>
        </>
      ) : (
        <EmptyState
          title="Executive brief unavailable"
          description="The brief service did not return any content for the selected window. Try another window or check whether the brief backend route is returning data."
        />
      )}
    </div>
  );
}
