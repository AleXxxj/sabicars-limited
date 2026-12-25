"use client";

import Image, { type ImageProps } from "next/image";
import { cloudinaryLoader, deliveredByVercel, isOwnPhoto, masterSource, plainCloudinaryLoader } from "@/lib/media";

/**
 * next/image for vehicle photos, resized by Cloudinary or by Vercel
 * depending on NEXT_PUBLIC_IMAGE_DELIVERY (lib/media.ts explains the two).
 *
 * A client component because a loader is a function, and a Server Component
 * cannot pass a function to a Client Component (next/image is one). Pages hand
 * this plain data; the choice of loader stays on this side of the boundary.
 *
 * The photo carries the SabiCars logo (PHOTO_MARK in lib/media.ts). `plain`
 * leaves it off: where the photo is scenery and not a car for sale (the hero, a
 * dim backdrop, a blog cover), where it is too small to read, and on the staff's
 * and partners' own screens.
 */
export function VehicleImage({ alt, src, plain = false, ...props }: Omit<ImageProps, "loader"> & { plain?: boolean }) {
  const isCloudinary = typeof src === "string" && src.includes("res.cloudinary.com");
  if (!isCloudinary) return <Image alt={alt} src={src} {...props} />;
  if (deliveredByVercel() && isOwnPhoto(src as string)) return <Image alt={alt} src={masterSource(src as string, { marked: !plain })} {...props} />;
  return <Image alt={alt} src={src} {...props} loader={plain ? plainCloudinaryLoader : cloudinaryLoader} />;
}
