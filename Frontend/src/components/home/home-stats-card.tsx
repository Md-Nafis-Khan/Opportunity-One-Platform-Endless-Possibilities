import { HomeAmberDotIcon } from "@/components/home/home-icons";
import { formatBoardCount, type HomeBoardStats } from "@/lib/home-stats";
import { cn } from "@/lib/utils";

function getSummary(openJobs: number | null, openBriefs: number | null) {
  if (openJobs === null || openBriefs === null) {
    return "Board totals are temporarily unavailable.";
  }

  const total = openJobs + openBriefs;
  if (total === 1) {
    return "There is currently 1 open job or brief on the board.";
  }

  return `There are currently ${total.toLocaleString("en-US")} open jobs and briefs on the board.`;
}

type HomeStatsCardProps = {
  stats: HomeBoardStats;
  className?: string;
};

export function HomeStatsCard({ stats, className }: HomeStatsCardProps) {
  const items = [
    { label: "OPEN JOBS", value: stats.openJobs },
    { label: "BRIEFS", value: stats.openBriefs },
    { label: "ORGS", value: stats.organizations },
  ];

  return (
    <div
      className={cn(
        "flex flex-col items-start gap-4 rounded-[12px] border border-[#12241c1a] bg-white p-6 shadow-[0_12px_16px_#12241c14]",
        className,
      )}
    >
      <div className="flex w-full items-center justify-between">
        <p className="font-auth-body text-[11px] font-normal uppercase leading-[15.4px] tracking-[0.16em] text-auth-muted">
          Today on the board
        </p>
        <span className="flex h-[22px] w-[52px] items-center justify-center gap-[5px] rounded-full bg-[#e9a63c26]">
          <HomeAmberDotIcon className="size-1.5 shrink-0" />
          <span className="font-auth-body text-[10px] font-bold leading-[14px] text-auth-amber">
            LIVE
          </span>
        </span>
      </div>

      <div className="h-px w-full border-t border-dashed border-[#12241c33]" />

      <div className="flex w-full items-start">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex min-w-0 flex-1 flex-col items-start gap-0.5"
          >
            <p className="font-auth-body text-[30px] font-bold leading-[42px] text-auth-ink">
              {formatBoardCount(item.value)}
            </p>
            <p className="font-auth-body text-[10px] font-normal uppercase leading-[14px] tracking-[0.12em] text-auth-muted">
              {item.label}
            </p>
          </div>
        ))}
      </div>

      <div className="h-px w-full bg-[#12241c1a]" />

      <p className="w-full font-auth-body text-[12px] font-normal leading-[18px] text-auth-muted">
        {getSummary(stats.openJobs, stats.openBriefs)}
      </p>
    </div>
  );
}
