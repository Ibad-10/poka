"use client";
import { useUser } from "@clerk/nextjs";
import { useEffect } from "react";
import { setOwner } from "@/lib/api";

/** Sends the signed-in user's email as X-Owner. Guests send nothing. */
export function OwnerSync() {
  const { user } = useUser();
  useEffect(() => {
    setOwner(user?.primaryEmailAddress?.emailAddress || "");
  }, [user]);
  return null;
}
