import { useI18n } from "../../../controllers/I18nController";
import { Badge } from "@/presentation/components/ui/badge";
import { cn } from "@/presentation/lib/utils";
import { professionColor } from "../../utils/professionColors";
import Brand from "../Brand";
import { NAV_SECTIONS } from "../navigation";
import { cmBadge, failBadge, successBadge } from "../ResultBadge";

/** Illustrative data for the landing page — not a real account. */
const WEEKLY = [
  { short: "W1", cleared: 3, total: 3 },
  { short: "W2", cleared: 3, total: 3 },
  { short: "W3", cleared: 4, total: 4 },
  { short: "W4", cleared: 4, total: 4 },
  { short: "W5", cleared: 2, total: 4 },
  { short: "W6", cleared: 3, total: 3 },
  { short: "W7", cleared: 1, total: 3 },
  { short: "W8", cleared: 0, total: 3 },
];

const DAILY = [
  { short: "100", cleared: 1, total: 1 },
  { short: "99", cleared: 1, total: 1 },
  { short: "98", cleared: 3, total: 3 },
  { short: "97", cleared: 2, total: 3 },
  { short: "96", cleared: 0, total: 3 },
];

const LOGS = [
  { boss: "Ura", group: "W8", kill: true, cm: "CM", time: "6:48" },
  { boss: "Cerus", group: "SotO", kill: true, cm: "LCM", time: "8:02" },
  { boss: "Kanaxai", group: "99 CM", kill: true, cm: "CM", time: "4:31" },
  { boss: "Decima", group: "W8", kill: false, hp: "12.4%", time: "7:15" },
];

const SQUAD = [
  { spec: "Virtuoso", dps: 41.2 },
  { spec: "Weaver", dps: 38.9 },
  { spec: "Harbinger", dps: 36.5 },
  { spec: "Mechanist", dps: 33.1 },
  { spec: "Firebrand", dps: 9.8 },
];
const MAX_DPS = Math.max(...SQUAD.map((s) => s.dps));

const panel = "rounded-xl border bg-popover/80 p-4";
const panelTitle = "mb-3 text-sm text-muted-foreground";

function ClearPills({ items }: { items: { short: string; cleared: number; total: number }[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((p) => (
        <span
          key={p.short}
          className={cn(
            "flex min-w-11 flex-col items-center rounded-md border px-1.5 py-0.5 text-[11px] font-semibold",
            p.cleared === 0 && "text-muted-foreground",
            p.cleared > 0 && p.cleared < p.total && "border-warning/40 text-warning",
            p.cleared === p.total && "border-success/50 bg-success/10 text-success",
          )}
        >
          {p.short}
          <span className="font-normal">
            {p.cleared}/{p.total}
          </span>
        </span>
      ))}
    </div>
  );
}

/** The signed-in app in small: its sidebar, the clears, today's logs and a squad's DPS. */
export default function DashboardPreview() {
  const { t } = useI18n();

  return (
    <div className="landing-frame" aria-hidden="true">
      <div className="flex overflow-hidden rounded-xl border bg-background">
        <div className="hidden w-60 shrink-0 flex-col gap-1 border-r bg-popover p-4 text-sm md:flex">
          <div className="mb-4">
            <Brand />
          </div>
          {NAV_SECTIONS.flat().map((n, i) => (
            <span
              key={n.to}
              className={cn(
                "flex items-center gap-2.5 rounded-md border border-transparent px-3 py-2 text-muted-foreground",
                i === 0 && "bg-brand-fill text-white",
              )}
            >
              <n.icon className="size-4 shrink-0" />
              <span className="truncate">{t(n.label)}</span>
            </span>
          ))}
        </div>

        <div className="grid min-w-0 flex-1 content-start gap-3 p-3 sm:p-5 lg:grid-cols-[1.5fr_1fr]">
          <div className={panel}>
            <p className={panelTitle}>{t("landing.preview.weekly")}</p>
            <ClearPills items={WEEKLY} />
          </div>
          <div className={panel}>
            <p className={panelTitle}>{t("landing.preview.daily")} · CM</p>
            <ClearPills items={DAILY} />
          </div>

          <div className={panel}>
            <p className="mb-1 flex items-center justify-between text-sm text-muted-foreground">
              {t("landing.preview.today")}
              <span className="inline-flex items-center gap-1.5 text-xs text-success">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-success" />
                </span>
                {t("landing.preview.live")}
              </span>
            </p>
            <ul className="divide-y">
              {LOGS.map((l) => (
                <li key={l.boss} className="flex items-center gap-3 py-2.5 text-sm">
                  <span className="min-w-0 flex-1 truncate font-medium">{l.boss}</span>
                  <span className="hidden text-xs text-muted-foreground sm:inline">{l.group}</span>
                  <span className="flex gap-1">
                    <Badge variant="outline" className={l.kill ? successBadge : failBadge}>
                      {l.kill ? t("common.kill") : `${t("common.wipe")} · ${l.hp}`}
                    </Badge>
                    {l.cm && (
                      <Badge variant="outline" className={cmBadge}>
                        {l.cm}
                      </Badge>
                    )}
                  </span>
                  <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">{l.time}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={panel}>
            <p className={cn(panelTitle, "flex justify-between")}>
              Ura · CM <span>DPS</span>
            </p>
            <ul className="space-y-3.5">
              {SQUAD.map((s, i) => (
                <li key={s.spec} className="flex items-center gap-2.5 text-xs">
                  <span className="w-18 truncate text-muted-foreground">{s.spec}</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <span
                      className="block h-full origin-left rounded-full"
                      style={{
                        width: `${(s.dps / MAX_DPS) * 100}%`,
                        backgroundColor: professionColor(s.spec),
                        animation: `landing-bar 1.2s ${0.4 + i * 0.12}s cubic-bezier(0.2,0.7,0.2,1) backwards`,
                      }}
                    />
                  </span>
                  <span className="w-9 text-right tabular-nums">{s.dps}k</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
