import { NextResponse } from "next/server";
import { endClientSession } from "@/lib/auth";

export async function POST(req: Request) {
  await endClientSession();
  return NextResponse.redirect(new URL("/", req.url), 303);
}
