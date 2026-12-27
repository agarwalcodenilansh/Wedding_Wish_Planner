"use client";

import { useEffect, useMemo, useState } from "react";

export type CollagePhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

function useColumnCount() {
  const [count, setCount] = useState(2);

  useEffect(() => {
    const small = window.matchMedia("(min-width: 640px)");
    const wide = window.matchMedia("(min-width: 1280px)");
    const update = () => setCount(wide.matches ? 4 : small.matches ? 3 : 2);
    update();
    small.addEventListener("change", update);
    wide.addEventListener("change", update);
    return () => {
      small.removeEventListener("change", update);
      wide.removeEventListener("change", update);
    };
  }, []);

  return count;
}

function buildColumns(photos: CollagePhoto[], count: number) {
  const columns: CollagePhoto[][] = Array.from({ length: count }, () => []);
  const heights = Array.from({ length: count }, () => 0);

  for (const photo of photos) {
    let shortest = 0;
    for (let i = 1; i < count; i += 1) {
      if (heights[i] < heights[shortest]) shortest = i;
    }
    columns[shortest].push(photo);
    heights[shortest] += photo.height / photo.width + 0.06;
  }

  return columns;
}

export function PhotoCollage({
  photos,
  className = "",
}: {
  photos: CollagePhoto[];
  className?: string;
}) {
  const [revealed, setRevealed] = useState<string | null>(null);
  const columnCount = useColumnCount();
  const columns = useMemo(
    () => buildColumns(photos, columnCount),
    [photos, columnCount],
  );

  return (
    <div className={`flex items-start gap-3 sm:gap-4 ${className}`}>
      {columns.map((column, columnIndex) => (
        <div
          key={columnIndex}
          className="flex min-w-0 flex-1 flex-col gap-3 sm:gap-4"
        >
          {column.map((photo) => {
            const isRevealed = revealed === photo.src;
            return (
              <button
                type="button"
                key={photo.src}
                aria-pressed={isRevealed}
                aria-label={`${photo.alt} — tap to reveal in colour`}
                onPointerDown={(event) => {
                  if (event.pointerType === "mouse") return;
                  setRevealed((current) => (current === photo.src ? null : photo.src));
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === "mouse") setRevealed(null);
                }}
                onFocus={() => setRevealed(photo.src)}
                onBlur={() => setRevealed((current) => (current === photo.src ? null : current))}
                className="group block w-full cursor-pointer overflow-hidden rounded-2xl border border-[#FAF7F2]/15 p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9BBA3]"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  decoding="async"
                  className={`h-auto w-full transition duration-700 ease-out group-hover:scale-[1.04] group-hover:grayscale-0 ${
                    isRevealed ? "grayscale-0" : "grayscale"
                  }`}
                />
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
