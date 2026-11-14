import Link from "next/link";
import { Heart } from "lucide-react";

export default function WeddingNotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#FDFBF7] px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#EAE2D6] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F7F1E8] text-[#B84A39]">
          <Heart className="h-6 w-6" />
        </div>
        <h1 className="font-editorial mt-4 text-3xl font-semibold text-[#231B16]">
          Wedding page not found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#5E5148]">
          This link may have been mistyped, or the couple may have closed and removed their page.
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <Link
            href="/w/priya-and-rohan-x7k2"
            className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#B84A39] px-5 text-sm font-semibold text-white transition hover:bg-[#9E3C2D]"
          >
            View sample wedding page
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#EAE2D6] bg-white px-5 text-sm font-medium text-[#231B16] transition hover:bg-[#F7F1E8]"
          >
            Go to Wedding Goals home
          </Link>
        </div>
      </div>
    </main>
  );
}
