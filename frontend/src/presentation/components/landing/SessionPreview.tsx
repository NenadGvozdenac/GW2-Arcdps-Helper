import { useI18n } from "../../../controllers/I18nController";
import { cn } from "@/presentation/lib/utils";

/** An illustrative raid night: the attempts per wing, in order, with their length in seconds. */
const WINGS = [
  { short: "W6", attempts: [{ s: 214, kill: true }, { s: 341, kill: false }, { s: 352, kill: true }, { s: 398, kill: true }] },
  { short: "W7", attempts: [{ s: 276, kill: true }, { s: 305, kill: true }, { s: 188, kill: false }, { s: 420, kill: true }] },
  { short: "W8", attempts: [{ s: 302, kill: true }, { s: 435, kill: false }, { s: 431, kill: true }, { s: 408, kill: true }] },
];
const ATTEMPTS = WINGS.flatMap((w) => w.attempts);
const KILLS = ATTEMPTS.filter((a) => a.kill).length;

/** A session as blocks: one per attempt, as wide as it was long, green for a kill and red for a wipe. */
export default function SessionPreview() {
  const { t } = useI18n();
  return (
    <div className="rounded-xl border bg-popover/90 p-5" aria-hidden="true">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-heading text-lg">{t("landing.addon.sessionName")}</span>
        <span className="text-sm tabular-nums text-muted-foreground">
          1:42:07 · <span className="text-success">{t("boss.killsShort", { count: KILLS })}</span> ·{" "}
          <span className="text-destructive">{t("boss.wipesShort", { count: ATTEMPTS.length - KILLS })}</span>
        </span>
      </div>
      <ul className="space-y-3">
        {WINGS.map((w) => (
          <li key={w.short} className="flex items-center gap-3 text-xs font-semibold">
            <span className="w-6 text-muted-foreground">{w.short}</span>
            <span className="flex flex-1 gap-1">
              {w.attempts.map((a, i) => (
                <span
                  key={i}
                  className={cn("h-9 rounded-md border", a.kill ? "border-success/50 bg-success/25" : "border-destructive/50 bg-destructive/25")}
                  style={{ flexGrow: a.s, flexBasis: 0 }}
                />
              ))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
