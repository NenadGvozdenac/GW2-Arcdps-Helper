import { cn } from "@/presentation/lib/utils";

/**
 * Same dragon logo as the desktop uploader (uploader/resources/icon.png), white on a tile in the app's colour (drawn as a CSS mask).
 * `compact`: the logo only (the collapsed sidebar), `phoneCompact`: the logo only on a phone.
 */
export default function Brand({ compact = false, phoneCompact = false }: { compact?: boolean; phoneCompact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5 font-heading font-medium whitespace-nowrap">
      <span role="img" aria-label="GW2 ArcDPS Helper" className="brand-tile size-8 rounded-lg">
        <LogoMark className="size-6" />
      </span>
      {!compact && <span className={cn(phoneCompact && "max-sm:hidden")}>GW2 ArcDPS Helper</span>}
    </span>
  );
}

/** The dragon alone, in the text colour. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-current [mask-image:url(/logo.png)] [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]",
        className,
      )}
    />
  );
}
