import { BRAND } from "@/lib/branding";
import { cn } from "@/lib/utils";

export function Logo({ className, size = 44 }: { className?: string; size?: number }) {
  return (
    <img
      src={BRAND.logoUrl}
      alt={`${BRAND.name} logo`}
      width={size}
      height={size}
      className={cn("rounded-full object-cover ring-1 ring-accent/40", className)}
      style={{ width: size, height: size }}
    />
  );
}

export function BrandLockup({ subtitle, light }: { subtitle?: string; light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <Logo />
      <div className="leading-tight">
        <p
          className={cn(
            "font-display text-[15px] font-semibold tracking-tight",
            light ? "text-sidebar-foreground" : "text-foreground",
          )}
        >
          {BRAND.name}
        </p>
        <p className={cn("text-xs", light ? "text-sidebar-foreground/70" : "text-muted-foreground")}>
          {subtitle ?? BRAND.tagline}
        </p>
      </div>
    </div>
  );
}

export function BrandFooter() {
  return (
    <footer className="border-t border-border bg-card px-4 py-5 text-center text-xs text-muted-foreground sm:px-6">
      <p className="font-medium text-foreground">{BRAND.name}</p>
      <p className="mt-1">
        Contact:{" "}
        {BRAND.phones.map((phone, index) => (
          <span key={phone}>
            {index > 0 && " · "}
            <a className="hover:text-accent-foreground hover:underline" href={`tel:${phone}`}>
              {phone}
            </a>
          </span>
        ))}
      </p>
      <p className="mt-1">
        © {new Date().getFullYear()} {BRAND.name}. {BRAND.tagline}.
      </p>
    </footer>
  );
}
