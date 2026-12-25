import Link from "@/components/IntentLink";
import { VehicleImage } from "@/components/VehicleImage";
import type { VehicleWithCover } from "@/lib/repositories/vehicles";
import { photoAlt, priceLabel, vehicleTitle } from "@/lib/vehicle";

/** A car as one large photo, its name and price across the foot, leading to its page. The car must have a photo. */
export function CarPhotoLink({ car, sizes, priority = false, className = "" }: { car: VehicleWithCover; sizes: string; priority?: boolean; className?: string }) {
  return (
    <Link href={`/vehicles/${car.slug}`} className={`group relative block overflow-hidden rounded-3xl border border-white/[0.08] ${className}`}>
      {/* plain: the name and price lie where the logo would be. */}
      <VehicleImage
        plain
        src={car.cover!.url}
        alt={photoAlt(car)}
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover transition-transform duration-[var(--duration-slow)] ease-[var(--ease-out)] group-hover:scale-[1.03]"
      />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#090E0A]/80 via-transparent to-transparent" />
      <span className="glass absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm text-white">
        <span className="truncate">{vehicleTitle(car)}</span>{" "}
        <span className="figures shrink-0 font-semibold text-green-200">{priceLabel(car)}</span>
      </span>
    </Link>
  );
}
