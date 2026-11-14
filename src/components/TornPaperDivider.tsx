import React from "react";

interface TornEdgeProps {
  fillColor?: string; // Default to paper-ivory #F5F0E7
  className?: string;
  flip?: boolean;
}

/**
 * Organic, natural torn paper edge divider.
 * Creates an authentic deckled paper transition between photographs and paper stationery.
 */
export function TornEdgeBottom({
  fillColor = "#F5F0E7",
  className = "w-full -mt-4 sm:-mt-6 relative z-10 block",
}: TornEdgeProps) {
  return (
    <svg
      viewBox="0 0 1200 48"
      preserveAspectRatio="none"
      className={className}
      fill={fillColor}
      xmlns="http://www.w3.org/2000/svg"
      style={{ height: "36px" }}
    >
      {/* Soft shadow layer underneath for depth */}
      <path
        d="M0 24 C 65 14, 110 32, 175 18 C 240 6, 295 28, 360 16 C 425 7, 480 30, 545 20 C 615 9, 670 29, 735 15 C 805 4, 865 31, 930 18 C 995 9, 1060 26, 1125 15 C 1165 8, 1185 22, 1200 18 L 1200 48 L 0 48 Z"
        fill="rgba(0,0,0,0.06)"
      />
      {/* Primary organic deckled paper tear */}
      <path
        d="M0 20 C 45 10, 85 26, 130 14 C 185 3, 235 24, 285 12 C 340 2, 390 26, 445 14 C 500 5, 555 28, 610 16 C 670 3, 725 25, 780 13 C 835 4, 890 27, 945 15 C 1000 6, 1055 24, 1110 13 C 1155 4, 1180 20, 1200 14 L 1200 48 L 0 48 Z"
      />
    </svg>
  );
}

export function TornEdgeTop({
  fillColor = "#F5F0E7",
  className = "w-full -mb-4 sm:-mb-6 relative z-10 block rotate-180",
}: TornEdgeProps) {
  return (
    <svg
      viewBox="0 0 1200 48"
      preserveAspectRatio="none"
      className={className}
      fill={fillColor}
      xmlns="http://www.w3.org/2000/svg"
      style={{ height: "36px" }}
    >
      <path
        d="M0 24 C 65 14, 110 32, 175 18 C 240 6, 295 28, 360 16 C 425 7, 480 30, 545 20 C 615 9, 670 29, 735 15 C 805 4, 865 31, 930 18 C 995 9, 1060 26, 1125 15 C 1165 8, 1185 22, 1200 18 L 1200 48 L 0 48 Z"
        fill="rgba(0,0,0,0.06)"
      />
      <path
        d="M0 20 C 45 10, 85 26, 130 14 C 185 3, 235 24, 285 12 C 340 2, 390 26, 445 14 C 500 5, 555 28, 610 16 C 670 3, 725 25, 780 13 C 835 4, 890 27, 945 15 C 1000 6, 1055 24, 1110 13 C 1155 4, 1180 20, 1200 14 L 1200 48 L 0 48 Z"
      />
    </svg>
  );
}

export function TornPaperBlueTop({
  className = "w-full -mb-3 sm:-mb-4 relative z-10 block",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 1200 36"
      preserveAspectRatio="none"
      className={className}
      fill="#DDE5EB"
      xmlns="http://www.w3.org/2000/svg"
      style={{ height: "24px" }}
    >
      <path d="M0 16 C 60 4, 130 24, 210 10 C 290 0, 370 22, 450 8 C 530 0, 610 20, 690 10 C 770 0, 850 22, 930 8 C 1010 0, 1090 20, 1200 10 L 1200 36 L 0 36 Z" />
    </svg>
  );
}

export function TornPaperBlueBottom({
  className = "w-full -mt-3 sm:-mt-4 relative z-10 block rotate-180",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 1200 36"
      preserveAspectRatio="none"
      className={className}
      fill="#DDE5EB"
      xmlns="http://www.w3.org/2000/svg"
      style={{ height: "24px" }}
    >
      <path d="M0 16 C 60 4, 130 24, 210 10 C 290 0, 370 22, 450 8 C 530 0, 610 20, 690 10 C 770 0, 850 22, 930 8 C 1010 0, 1090 20, 1200 10 L 1200 36 L 0 36 Z" />
    </svg>
  );
}
