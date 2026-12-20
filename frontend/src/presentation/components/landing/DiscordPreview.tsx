import { useI18n } from "../../../controllers/I18nController";
import { LogoMark } from "../Brand";

/** Illustrative kills of the summary. */
const KILLS = [
  { boss: "Greer", time: "5:02" },
  { boss: "Decima", time: "7:11" },
  { boss: "Ura (CM)", time: "6:48" },
];

/** A session's summary the way it arrives in a Discord channel. */
export default function DiscordPreview() {
  const { t } = useI18n();
  return (
    <div className="flex gap-3 rounded-xl border bg-popover/90 p-5" aria-hidden="true">
      <span className="brand-tile size-10 rounded-full">
        <LogoMark className="size-6" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="mb-2 text-sm font-semibold">GW2 ArcDPS Helper</p>
        <div className="rounded-md border-l-4 border-success bg-secondary px-4 py-3 text-sm">
          <p className="mb-2 font-semibold">{t("landing.addon.sessionName")}</p>
          <ul className="space-y-1.5">
            {KILLS.map((k) => (
              <li key={k.boss} className="flex gap-3">
                <span className="flex-1 truncate">{k.boss}</span>
                <span className="text-success">{t("common.kill")}</span>
                <span className="w-9 text-right tabular-nums text-muted-foreground">{k.time}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
