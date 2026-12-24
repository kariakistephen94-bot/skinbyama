import { useId } from "react";
import type { PackForm } from "@/lib/types";

/** Lighten (amt > 0) or darken (amt < 0) a hex colour. */
function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
    Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt))
  );
  return `#${ch.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Illustrated pack shot. Renders a studio-lit vector of the product's packaging
 * so the store has consistent, art-directed imagery until real photography is
 * dropped into /public/products and referenced in the catalogue.
 */
export function PackShot({
  form,
  color,
  accent,
  brand,
  label,
  angle = "front",
  className,
}: {
  form: PackForm;
  color: string;
  accent: string;
  /** The maker's name for the label. Left off when not known. */
  brand?: string;
  label: string;
  angle?: "front" | "detail" | "side";
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const id = (n: string) => `${n}-${uid}`;
  const maker = (brand ?? "").toUpperCase().slice(0, 14);
  const short = label.split(" ").slice(0, 2).join(" ");
  // Normalise visual weight so short packs (jars, bars) don't look lost in the frame
  const mass: Record<PackForm, number> = { pump: 1, jar: 1.22, bar: 1.32, tub: 1.08, flacon: 1.05, stick: 1, mist: 1, tube: 1 };
  const focusY: Record<PackForm, number> = { pump: 318, jar: 368, bar: 380, tub: 340, flacon: 330, stick: 340, mist: 315, tube: 255 };
  const transform =
    angle === "detail"
      ? `translate(${200 - 200 * 1.7} ${250 - focusY[form] * 1.7}) scale(1.7)`
      : angle === "side"
        ? `rotate(-7 200 436) translate(${200 - 200 * 0.95 * mass[form]} ${436 - 436 * 0.95 * mass[form]}) scale(${0.95 * mass[form]})`
        : `translate(${200 - 200 * mass[form]} ${436 - 436 * mass[form]}) scale(${mass[form]})`;

  const Label = ({ x, y, w, h, small = false }: { x: number; y: number; w: number; h: number; small?: boolean }) => (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#fbf8f3" opacity={0.92} rx={2} />
      <text
        x={x + w / 2}
        y={y + h * 0.3}
        textAnchor="middle"
        fontFamily="var(--font-manrope), sans-serif"
        fontSize={small ? 8 : 10}
        letterSpacing={0.5}
        fill={accent === "#fbf8f3" ? "#3b2410" : accent}
      >
        {maker}
      </text>
      <line x1={x + w * 0.3} x2={x + w * 0.7} y1={y + h * 0.42} y2={y + h * 0.42} stroke={accent} strokeOpacity={0.35} />
      <text
        x={x + w / 2}
        y={y + h * 0.66}
        textAnchor="middle"
        fontFamily="var(--font-manrope), sans-serif"
        fontWeight={600}
        fontSize={small ? 8.5 : 11}
        fill="#3b2410"
      >
        {short}
      </text>
    </g>
  );

  const body = (() => {
    switch (form) {
      case "pump":
        return (
          <>
            <rect x={188} y={92} width={24} height={40} fill={`url(#${id("cap")})`} />
            <path d="M176 92 h72 a6 6 0 0 1 6 6 v6 h-78z" fill={`url(#${id("cap")})`} />
            <rect x={246} y={96} width={40} height={8} rx={3} fill={`url(#${id("cap")})`} />
            <rect x={172} y={130} width={56} height={34} rx={4} fill={`url(#${id("cap")})`} />
            <path d="M140 200 q0-36 36-36 h48 q36 0 36 36 v212 q0 22-22 22 h-76 q-22 0-22-22z" fill={`url(#${id("body")})`} />
            <Label x={152} y={270} w={96} h={96} />
          </>
        );
      case "jar":
        return (
          <>
            <rect x={108} y={300} width={184} height={130} rx={22} fill={`url(#${id("body")})`} />
            <rect x={102} y={250} width={196} height={60} rx={10} fill={`url(#${id("cap")})`} />
            <rect x={102} y={300} width={196} height={6} fill="#000" opacity={0.12} />
            <Label x={140} y={330} w={120} h={76} />
          </>
        );
      case "bar":
        return (
          <>
            <path d="M92 360 q0-28 30-34 l156-0 q30 6 30 34 v40 q0 30-30 30 h-156 q-30 0-30-30z" fill={`url(#${id("body")})`} />
            <ellipse cx={200} cy={352} rx={104} ry={26} fill={color} />
            <ellipse cx={200} cy={352} rx={104} ry={26} fill={`url(#${id("top")})`} />
            <text
              x={200}
              y={358}
              textAnchor="middle"
              fontFamily="var(--font-manrope), sans-serif"
              fontSize={14}
              letterSpacing={3}
              fill="#000"
              opacity={0.18}
            >
              {maker}
            </text>
            <rect x={150} y={392} width={100} height={22} fill="#fbf8f3" opacity={0.9} />
            <text x={200} y={407} textAnchor="middle" fontFamily="var(--font-manrope), sans-serif" fontSize={7.5} letterSpacing={0.5} fill="#3b2410">
              {short.toUpperCase()}
            </text>
          </>
        );
      case "tub":
        return (
          <>
            <rect x={130} y={236} width={140} height={196} rx={14} fill={`url(#${id("body")})`} />
            <rect x={124} y={196} width={152} height={52} rx={8} fill={`url(#${id("cap")})`} />
            {Array.from({ length: 14 }).map((_, i) => (
              <line key={i} x1={130 + i * 11} x2={130 + i * 11} y1={200} y2={244} stroke="#000" strokeOpacity={0.08} />
            ))}
            <Label x={142} y={290} w={116} h={100} />
          </>
        );
      case "flacon":
        return (
          <>
            <rect x={160} y={126} width={80} height={78} rx={6} fill={`url(#${id("cap")})`} />
            <rect x={184} y={200} width={32} height={30} fill="#c8b9a2" />
            <rect x={124} y={228} width={152} height={200} rx={20} fill="#ffffff" opacity={0.55} stroke="#fff" strokeOpacity={0.8} />
            <rect x={136} y={262} width={128} height={154} rx={12} fill={`url(#${id("body")})`} opacity={0.92} />
            <rect x={134} y={236} width={10} height={180} rx={5} fill="#fff" opacity={0.5} />
            <Label x={152} y={300} w={96} h={70} small />
          </>
        );
      case "stick":
        return (
          <>
            <rect x={156} y={150} width={88} height={282} rx={34} fill={`url(#${id("body")})`} />
            <path d="M156 184 q0-34 34-34 h20 q34 0 34 34 v66 h-88z" fill={`url(#${id("cap")})`} />
            <rect x={156} y={246} width={88} height={4} fill="#000" opacity={0.15} />
            <Label x={166} y={290} w={68} h={100} small />
          </>
        );
      case "mist":
        return (
          <>
            <rect x={182} y={92} width={36} height={48} rx={6} fill={`url(#${id("cap")})`} />
            <rect x={176} y={136} width={48} height={26} rx={4} fill={`url(#${id("cap")})`} />
            <rect x={150} y={158} width={100} height={274} rx={40} fill={`url(#${id("body")})`} />
            <Label x={160} y={260} w={80} h={110} small />
          </>
        );
      case "tube":
      default:
        return (
          <>
            <path d="M150 120 h100 l14 270 h-128z" fill={`url(#${id("body")})`} />
            <rect x={170} y={390} width={60} height={42} rx={6} fill={`url(#${id("cap")})`} />
            <Label x={160} y={200} w={80} h={110} small />
          </>
        );
    }
  })();

  return (
    <svg viewBox="0 0 400 500" className={className} role="img" aria-label={`${label} packaging`}>
      <defs>
        <linearGradient id={id("body")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={shade(color, -0.28)} />
          <stop offset="0.14" stopColor={color} />
          <stop offset="0.3" stopColor={shade(color, 0.32)} />
          <stop offset="0.44" stopColor={color} />
          <stop offset="0.84" stopColor={shade(color, -0.06)} />
          <stop offset="1" stopColor={shade(color, -0.34)} />
        </linearGradient>
        <linearGradient id={id("cap")} x1="0" x2="1">
          <stop offset="0" stopColor={shade(accent, -0.3)} />
          <stop offset="0.28" stopColor={accent} />
          <stop offset="0.38" stopColor={shade(accent, 0.38)} />
          <stop offset="0.52" stopColor={accent} />
          <stop offset="1" stopColor={shade(accent, -0.45)} />
        </linearGradient>
        <radialGradient id={id("top")} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity={0.35} />
          <stop offset="1" stopColor="#fff" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={id("shadow")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#3b2410" stopOpacity={0.35} />
          <stop offset="1" stopColor="#3b2410" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={transform}>
        <ellipse cx={200} cy={436} rx={130} ry={16} fill={`url(#${id("shadow")})`} />
        {body}
      </g>
    </svg>
  );
}
