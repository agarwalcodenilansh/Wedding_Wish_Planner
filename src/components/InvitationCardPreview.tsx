import type { CardTemplate } from "@/lib/card-templates";

/**
 * Renders an invitation card: template artwork (900×1200, 3:4) with the
 * couple names / date / venue overlaid in the artwork's calm zone.
 * Used by the dashboard picker, the /wedding-cards gallery, the landing
 * teaser and the guest page hero, so what couples pick is what guests see.
 *
 * Text sizing uses container-query units (cqw) so the same component is
 * readable as a 160px gallery thumb and as a full guest-page hero.
 */
export function InvitationCardPreview({
  template,
  partner1Name,
  partner2Name,
  dateLabel,
  venueLabel,
  eyebrow = "The wedding of",
  className = "",
}: {
  template: CardTemplate;
  partner1Name: string;
  partner2Name: string;
  /** Pre-formatted date, e.g. "14 February 2027". */
  dateLabel?: string | null;
  venueLabel?: string | null;
  eyebrow?: string;
  className?: string;
}) {
  const light = template.textTone === "light";
  const zoneClass =
    template.textZone === "upper"
      ? "justify-start pt-[16%]"
      : template.textZone === "middle-band"
        ? "justify-center pb-[6%]"
        : "justify-center";

  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden bg-[#FAF7F2] [container-type:inline-size] ${className}`}
      role="img"
      aria-label={`${template.name} invitation card for ${partner1Name} and ${partner2Name}`}
    >
      {template.artwork ? (
        // Plain <img>: artwork is a local 900×1200 webp; keeps canvas
        // export and guest page simple (no next/image optimizer hop).
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={template.artwork}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% -10%, rgba(201,162,39,.28), transparent 55%), linear-gradient(170deg, #7a0e2a 0%, #5C0A1E 55%, #420615 100%)",
          }}
        >
          <div className="absolute inset-[4%] rounded-t-[999px] rounded-b-[6%] border border-[#C9A227]/70" />
          <div className="absolute inset-[6.5%] rounded-t-[999px] rounded-b-[5%] border border-[#C9A227]/40" />
        </div>
      )}

      {/* Readability scrim only where artwork is dark/busy behind text */}
      {template.artwork &&
        (light ? (
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_72%_46%_at_50%_47%,rgba(10,6,24,0.52),transparent_72%)]" />
        ) : (
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 68% 40% at 50% ${
                template.textZone === "upper" ? "30%" : "50%"
              }, rgba(255,249,238,0.55), transparent 72%)`,
            }}
          />
        ))}

      <div
        className={`absolute inset-0 flex flex-col items-center px-[13%] text-center ${zoneClass}`}
        style={{ color: template.accent }}
      >
        <p
          className="font-semibold uppercase"
          style={{
            color: template.accentSoft,
            fontSize: "3.4cqw",
            letterSpacing: "0.32em",
            textShadow: light ? "0 1px 8px rgba(0,0,0,.55)" : undefined,
          }}
        >
          {eyebrow}
        </p>

        <p
          className="font-script leading-[1.12]"
          style={{
            fontSize: "11.5cqw",
            marginTop: "3cqw",
            textShadow: light
              ? "0 2px 14px rgba(0,0,0,.6)"
              : "0 1px 0 rgba(255,249,238,.65)",
          }}
        >
          {partner1Name}
          <span
            className="font-editorial italic"
            style={{ color: template.accentSoft, fontSize: "7cqw" }}
          >
            {" & "}
          </span>
          {partner2Name}
        </p>

        <div
          className="flex items-center justify-center"
          style={{ gap: "2cqw", marginTop: "3.5cqw" }}
          aria-hidden
        >
          <span
            className="h-px"
            style={{
              width: "14cqw",
              background: `linear-gradient(to right, transparent, ${template.accentSoft})`,
            }}
          />
          <span style={{ color: template.accentSoft, fontSize: "2.6cqw" }}>◆</span>
          <span
            className="h-px"
            style={{
              width: "14cqw",
              background: `linear-gradient(to left, transparent, ${template.accentSoft})`,
            }}
          />
        </div>

        {dateLabel && (
          <p
            className="font-editorial font-semibold uppercase"
            style={{
              fontSize: "4.6cqw",
              letterSpacing: "0.18em",
              marginTop: "3cqw",
              textShadow: light ? "0 1px 10px rgba(0,0,0,.6)" : undefined,
            }}
          >
            {dateLabel}
          </p>
        )}
        {venueLabel && (
          <p
            className="font-editorial"
            style={{
              color: template.accentSoft,
              fontSize: "3.9cqw",
              letterSpacing: "0.06em",
              marginTop: "1.6cqw",
              textShadow: light ? "0 1px 10px rgba(0,0,0,.65)" : undefined,
            }}
          >
            {venueLabel}
          </p>
        )}
      </div>
    </div>
  );
}
