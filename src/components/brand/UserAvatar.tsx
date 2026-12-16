"use client";

import React, { useMemo, useState } from "react";
import { createAvatar } from "@dicebear/core";
import { notionists } from "@dicebear/collection";

interface UserAvatarProps {
  seed: string;
  fullName: string;
  avatarUrl?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "h-7 w-7",
  md: "h-8 w-8",
  lg: "h-10 w-10",
};

/**
 * Deterministic illustrated people avatar powered 100% locally by DiceBear (notionists).
 * Automatically prefers an allowlisted Google OAuth photo when available, falling back
 * cleanly to the local DiceBear SVG data URI with zero external CDN requests.
 */
export function UserAvatar({
  seed,
  fullName,
  avatarUrl,
  size = "md",
  className = "",
}: UserAvatarProps) {
  const [photoError, setPhotoError] = useState(false);

  const dicebearUri = useMemo(() => {
    const safeSeed = seed?.trim() || fullName?.trim() || "metrica-partner";
    return createAvatar(notionists, {
      seed: safeSeed,
      backgroundColor: ["f4f4f5", "fafafa", "e4e4e7"],
      radius: 50,
    }).toDataUri();
  }, [seed, fullName]);

  const useGooglePhoto =
    Boolean(avatarUrl) &&
    !photoError &&
    avatarUrl!.startsWith("https://lh3.googleusercontent.com/");

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full border border-[#E4E4E7] bg-[#F4F4F5] ${SIZE_CLASSES[size]} ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={useGooglePhoto ? avatarUrl! : dicebearUri}
        alt={fullName}
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover"
        onError={() => {
          if (useGooglePhoto) setPhotoError(true);
        }}
      />
    </div>
  );
}
