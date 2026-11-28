import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// No routes are protected: guests can attack. Clerk only runs once CLERK_SECRET_KEY is set,
// so a missing key never breaks the site.
export default process.env.CLERK_SECRET_KEY ? clerkMiddleware() : () => NextResponse.next();

export const config = {
  matcher: [
    "/((?!_next|[^?]*\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
