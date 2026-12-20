import { useEffect, useRef, useState, type ComponentType, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BellIcon,
  ChevronDownIcon,
  CircleDotIcon,
  ClipboardPasteIcon,
  CloudUploadIcon,
  DownloadIcon,
  FileChartColumnIcon,
  FolderOpenIcon,
  Gamepad2Icon,
  HistoryIcon,
  KeyRoundIcon,
  LayersIcon,
  LayoutDashboardIcon,
  MonitorIcon,
  MousePointerClickIcon,
  RadioIcon,
  RefreshCwIcon,
  Share2Icon,
  SparklesIcon,
  SwordsIcon,
  TimerIcon,
  TrophyIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import { ADDON_DOWNLOAD_URL, SOURCE_URL, UPLOADER_DOWNLOAD_URL } from "../../config/constants";
import { useI18n } from "../../controllers/I18nController";
import { ENCOUNTERS } from "../../domain/data/encounters";
import { downloadService } from "../../services/downloadService";
import { encounterService } from "../../services/encounterService";
import type { Downloads } from "../../domain/types/release.types";
import type { TranslationKey } from "../../i18n/i18n.types";
import { Button } from "@/presentation/components/ui/button";
import { cn } from "@/presentation/lib/utils";
import Brand, { LogoMark } from "../components/Brand";
import LanguageSwitcher from "../components/LanguageSwitcher";
import AddonPreview from "../components/landing/AddonPreview";
import DashboardPreview from "../components/landing/DashboardPreview";
import DiscordPreview from "../components/landing/DiscordPreview";
import SessionPreview from "../components/landing/SessionPreview";
import UploaderPreview from "../components/landing/UploaderPreview";

const STEPS: { icon: LucideIcon; title: TranslationKey; body: TranslationKey }[] = [
  { icon: SwordsIcon, title: "landing.how.step1Title", body: "landing.how.step1Body" },
  { icon: CloudUploadIcon, title: "landing.how.step2Title", body: "landing.how.step2Body" },
  { icon: FileChartColumnIcon, title: "landing.how.step3Title", body: "landing.how.step3Body" },
  { icon: LayoutDashboardIcon, title: "landing.how.step4Title", body: "landing.how.step4Body" },
];

/** The two with a picture. */
const HIGHLIGHTS: { title: TranslationKey; body: TranslationKey; Preview: ComponentType }[] = [
  { title: "landing.features.sessionsTitle", body: "landing.features.sessionsBody", Preview: SessionPreview },
  { title: "landing.features.discordTitle", body: "landing.features.discordBody", Preview: DiscordPreview },
];

const FEATURES: { icon: LucideIcon; title: TranslationKey; body: TranslationKey }[] = [
  { icon: TrophyIcon, title: "landing.features.clearsTitle", body: "landing.features.clearsBody" },
  { icon: UsersIcon, title: "landing.features.squadTitle", body: "landing.features.squadBody" },
  { icon: LayersIcon, title: "landing.features.catalogueTitle", body: "landing.features.catalogueBody" },
  { icon: TimerIcon, title: "landing.features.recordsTitle", body: "landing.features.recordsBody" },
  { icon: SparklesIcon, title: "landing.features.cmTitle", body: "landing.features.cmBody" },
  { icon: HistoryIcon, title: "landing.features.historyTitle", body: "landing.features.historyBody" },
  { icon: RadioIcon, title: "landing.features.liveTitle", body: "landing.features.liveBody" },
  { icon: ClipboardPasteIcon, title: "landing.features.pasteTitle", body: "landing.features.pasteBody" },
  { icon: Share2Icon, title: "landing.features.shareTitle", body: "landing.features.shareBody" },
];

const UPLOADER_POINTS: { icon: LucideIcon; text: TranslationKey }[] = [
  { icon: FolderOpenIcon, text: "landing.uploader.point1" },
  { icon: KeyRoundIcon, text: "landing.uploader.point2" },
  { icon: BellIcon, text: "landing.uploader.point3" },
  { icon: RadioIcon, text: "landing.uploader.point4" },
];

const ADDON_POINTS: { icon: LucideIcon; text: TranslationKey }[] = [
  { icon: CircleDotIcon, text: "landing.addon.point1" },
  { icon: CloudUploadIcon, text: "landing.addon.point2" },
  { icon: MousePointerClickIcon, text: "landing.addon.point3" },
  { icon: RefreshCwIcon, text: "landing.addon.point4" },
];

const FAQ: { q: TranslationKey; a: TranslationKey }[] = [
  { q: "landing.faq.q1", a: "landing.faq.a1" },
  { q: "landing.faq.q2", a: "landing.faq.a2" },
  { q: "landing.faq.q5", a: "landing.faq.a5" },
  { q: "landing.faq.q6", a: "landing.faq.a6" },
  { q: "landing.faq.q7", a: "landing.faq.a7" },
  { q: "landing.faq.q8", a: "landing.faq.a8" },
  { q: "landing.faq.q9", a: "landing.faq.a9" },
  { q: "landing.faq.q10", a: "landing.faq.a10" },
  { q: "landing.faq.q3", a: "landing.faq.a3" },
  { q: "landing.faq.q4", a: "landing.faq.a4" },
];

function useLandingController() {
  // The links are fixed (always the newest file). GitHub's API only adds the version number next to them, when it
  // answers (it is rate-limited per visitor).
  const [downloads, setDownloads] = useState<Downloads>({ uploader: null, addon: null });
  useEffect(() => {
    let cancelled = false;
    downloadService.latest().then((d) => !cancelled && setDownloads(d));
    return () => {
      cancelled = true;
    };
  }, []);

  return {
    uploaderUrl: UPLOADER_DOWNLOAD_URL,
    uploaderVersion: downloads.uploader?.version ?? null,
    addonUrl: ADDON_DOWNLOAD_URL,
    addonVersion: downloads.addon?.version ?? null,
    stats: [
      { value: encounterService.groupsFor("raid").length, label: "landing.hero.stat1" as TranslationKey },
      { value: encounterService.groupsFor("fractal").length, label: "landing.hero.stat2" as TranslationKey },
      { value: encounterService.groupsFor("strike").length, label: "landing.hero.stat3" as TranslationKey },
      { value: ENCOUNTERS.length, label: "landing.hero.stat4" as TranslationKey },
    ],
  };
}

/** Fades its children in the first time they scroll into view. */
function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.classList.add("is-visible");
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn("reveal", className)} style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
}

const headingClass = "text-3xl leading-tight font-normal text-balance sm:text-[2.625rem]";

function SectionHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <Reveal className="mx-auto mb-14 max-w-3xl text-center">
      <h2 className={headingClass}>{title}</h2>
      {subtitle && <p className="mx-auto mt-4 max-w-xl text-muted-foreground text-pretty">{subtitle}</p>}
    </Reveal>
  );
}

/** The glowing line between two sections. */
function GlowLine() {
  return <div className="landing-line mx-auto max-w-6xl" aria-hidden="true" />;
}

interface AppSectionProps {
  id: string;
  icon: LucideIcon;
  label: string;
  title: string;
  body: string;
  points: { icon: LucideIcon; text: TranslationKey }[];
  url: string;
  download: string;
  hint: string;
  /** The preview on the right instead of the left. */
  flip?: boolean;
  preview: ReactNode;
  /** Under the download button. */
  children: ReactNode;
}

/** The uploader and the addon: its preview on a lit panel, beside what it does and its download. */
function AppSection({ id, icon: Icon, label, title, body, points, url, download, hint, flip, preview, children }: AppSectionProps) {
  const { t } = useI18n();
  return (
    <section id={id} className="scroll-mt-20 px-4 py-16">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className={cn(flip && "lg:order-last")}>
          <div className={cn("landing-stage grid min-h-96 grid-cols-1 place-items-center p-5 sm:p-10 lg:min-h-[34rem]", flip && "landing-stage-flip")}>
            <div className="w-full max-w-md">{preview}</div>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <p className="mb-5 flex items-center gap-3">
            <span className="grid size-8 place-items-center rounded-lg bg-foreground text-background">
              <Icon className="size-4.5" />
            </span>
            {label}
          </p>
          <h2 className={headingClass}>{title}</h2>
          <p className="mt-4 text-muted-foreground text-pretty">{body}</p>
          <ul className="mt-7 space-y-3.5">
            {points.map((p) => (
              <li key={p.text} className="flex items-start gap-3 text-[15px]">
                <p.icon className="mt-0.5 size-4.5 shrink-0 text-[var(--brand)]" />
                {t(p.text)}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button asChild size="lg">
              <a href={url}>
                <DownloadIcon /> {download}
              </a>
            </Button>
            <span className="text-sm text-muted-foreground">{hint}</span>
          </div>
          <p className="mt-6 text-sm text-muted-foreground text-pretty">{children}</p>
        </Reveal>
      </div>
    </section>
  );
}

function GithubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

export default function LandingPage() {
  const { stats, uploaderUrl, uploaderVersion, addonUrl, addonVersion } = useLandingController();
  const { t } = useI18n();

  return (
    <div className="landing relative min-h-svh overflow-x-clip">
      {/* ---------- Nav ---------- */}
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <Link to="/">
            <Brand phoneCompact />
          </Link>
          <nav className="hidden flex-1 justify-center gap-1 md:flex">
            {(
              [
                ["#how", "landing.nav.howItWorks"],
                ["#features", "landing.nav.features"],
                ["#uploader", "landing.nav.uploader"],
                ["#addon", "landing.nav.addon"],
              ] as const
            ).map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="rounded-md px-4 py-2 text-[15px] transition-colors hover:text-[var(--brand)]"
              >
                {t(label)}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <LanguageSwitcher />
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link to="/login">{t("landing.nav.signIn")}</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-lg">
              <Link to="/register">{t("landing.nav.getStarted")}</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="relative px-4 pt-14 pb-20 sm:pt-16">
        <div className="landing-stars pointer-events-none absolute inset-x-0 top-0 h-[46rem]" />
        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
          <Reveal>
            <span className="brand-tile mb-7 size-19 rounded-2xl shadow-[0_6px_0_oklch(0.28_0.11_var(--tone))]">
              <LogoMark className="size-14" />
            </span>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="text-[2.5rem] leading-[1.2] font-normal text-balance sm:text-6xl sm:leading-[1.25]">
              {t("landing.hero.titleBefore")} <span className="sm:block">{t("landing.hero.titleHighlight")}</span>
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="mt-4 max-w-xl text-foreground/80 text-pretty">{t("landing.hero.subtitle")}</p>
          </Reveal>
          <Reveal delay={240} className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="outline">
              <a href="#how">{t("landing.hero.secondary")}</a>
            </Button>
            <Button asChild size="lg">
              <Link to="/register">
                {t("landing.hero.primary")} <ArrowRightIcon />
              </Link>
            </Button>
          </Reveal>
        </div>

        <div className="relative mx-auto mt-20 max-w-6xl">
          <div className="landing-hero-glow pointer-events-none absolute -inset-x-[12vw] -top-72 -bottom-28" />
          <Reveal delay={200} className="relative">
            <DashboardPreview />
          </Reveal>
        </div>

        <Reveal className="relative mx-auto mt-16 max-w-4xl text-center">
          <p className="font-heading text-xl text-balance sm:text-2xl">{t("landing.hero.eyebrow")}</p>
          <dl className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse">
                <dt className="text-sm text-muted-foreground">{t(s.label)}</dt>
                <dd className="font-heading text-5xl tabular-nums text-[var(--brand)]">{s.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      <GlowLine />

      {/* ---------- How it works ---------- */}
      <section id="how" className="scroll-mt-20 px-4 py-24">
        <div className="mx-auto max-w-6xl">
          <SectionHeading title={t("landing.how.title")} subtitle={t("landing.how.subtitle")} />
          <ol className="relative grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-4">
            {/* Animated connector behind the step icons (desktop). */}
            <div className="landing-flow pointer-events-none absolute top-7 right-[12.5%] left-[12.5%] hidden h-0.5 opacity-60 lg:block" />
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <Reveal delay={i * 120} className="relative flex h-full flex-col items-center text-center">
                  <span className="relative z-10 mb-5 bg-background px-4">
                    <span className="brand-tile size-14 rounded-xl">
                      <s.icon className="size-7" />
                    </span>
                  </span>
                  <h3 className="mb-2 text-xl font-normal text-balance">
                    {i + 1}. {t(s.title)}
                  </h3>
                  <p className="text-[15px] text-muted-foreground text-pretty">{t(s.body)}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <GlowLine />

      {/* ---------- Features ---------- */}
      <section id="features" className="scroll-mt-20 px-4 py-24">
        <div className="mx-auto max-w-6xl">
          <SectionHeading title={t("landing.features.title")} />
          <div className="mb-6 grid gap-6 lg:grid-cols-2">
            {HIGHLIGHTS.map(({ title, body, Preview }, i) => (
              <Reveal key={title} delay={i * 90}>
                <div className="landing-lit flex h-full flex-col gap-8 p-6 sm:p-7">
                  <div>
                    <h3 className="mb-2 text-2xl font-normal">{t(title)}</h3>
                    <p className="text-[15px] text-foreground/80 text-pretty">{t(body)}</p>
                  </div>
                  <div className="mt-auto">
                    <Preview />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 90} className={cn(i === FEATURES.length - 1 && "sm:max-lg:col-span-2")}>
                <div className="flex h-full flex-col items-center rounded-xl border bg-deep px-7 py-8 text-center">
                  <span className="brand-tile mb-4 size-13 rounded-lg">
                    <f.icon className="size-6.5" />
                  </span>
                  <h3 className="mb-2.5 text-[1.375rem] leading-snug font-normal text-balance">{t(f.title)}</h3>
                  <p className="text-[15px] text-muted-foreground text-pretty">{t(f.body)}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <GlowLine />

      {/* ---------- Uploader and Nexus addon ---------- */}
      <div className="py-12">
        <AppSection
          id="uploader"
          icon={MonitorIcon}
          label={t("landing.uploader.eyebrow")}
          title={t("landing.uploader.title")}
          body={t("landing.uploader.body")}
          points={UPLOADER_POINTS}
          url={uploaderUrl}
          download={t("landing.uploader.download")}
          hint={`${uploaderVersion ? `v${uploaderVersion} · ` : ""}${t("landing.uploader.downloadHint")}`}
          preview={<UploaderPreview />}
        >
          {t("landing.uploader.addonTeaser")}{" "}
          <a href="#addon" className="inline-flex items-center gap-1 font-medium text-foreground hover:text-[var(--brand)]">
            <Gamepad2Icon className="size-4" /> {t("landing.uploader.addonLink")}
          </a>
        </AppSection>
        <AppSection
          id="addon"
          flip
          icon={Gamepad2Icon}
          label={t("landing.addon.eyebrow")}
          title={t("landing.addon.title")}
          body={t("landing.addon.body")}
          points={ADDON_POINTS}
          url={addonUrl}
          download={t("landing.addon.download")}
          hint={`${addonVersion ? `v${addonVersion} · ` : ""}${t("landing.addon.downloadHint")}`}
          preview={<AddonPreview />}
        >
          {t("landing.addon.installHint")}
        </AppSection>
      </div>

      <GlowLine />

      {/* ---------- FAQ ---------- */}
      <section className="px-4 py-24">
        <div className="mx-auto max-w-3xl">
          <SectionHeading title={t("landing.faq.title")} />
          <div className="space-y-3">
            {FAQ.map((f) => (
              <Reveal key={f.q}>
                <details className="group rounded-xl border bg-deep px-5 py-4 open:border-glow/50">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] [&::-webkit-details-marker]:hidden">
                    {t(f.q)}
                    <ChevronDownIcon className="size-4 shrink-0 text-[var(--brand)] transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 text-[15px] text-muted-foreground text-pretty">{t(f.a)}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Final CTA ---------- */}
      <section className="px-4 pb-28">
        <Reveal className="mx-auto max-w-5xl">
          <div className="landing-cta flex flex-col items-center rounded-2xl border px-6 pb-16 text-center sm:px-12">
            <span className="h-18 w-px bg-linear-to-b from-transparent to-glow/60" />
            <span className="brand-tile mb-7 size-14 rounded-xl">
              <LogoMark className="size-10" />
            </span>
            <h2 className={headingClass}>{t("landing.cta.title")}</h2>
            <p className="mt-4 max-w-xl text-foreground/80 text-pretty">{t("landing.cta.body")}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg" variant="outline">
                <Link to="/login">{t("landing.cta.secondary")}</Link>
              </Button>
              <Button asChild size="lg">
                <Link to="/register">
                  {t("landing.cta.primary")} <ArrowRightIcon />
                </Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl">{t("landing.footer.disclaimer")}</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/privacy" className="hover:text-foreground">
              {t("landing.footer.privacy")}
            </Link>
            <Link to="/terms" className="hover:text-foreground">
              {t("landing.footer.terms")}
            </Link>
            <Link to="/feedback" className="hover:text-foreground">
              {t("landing.footer.feedback")}
            </Link>
            <a
              href={SOURCE_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-foreground"
            >
              <GithubMark className="size-4" /> {t("landing.footer.source")}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
