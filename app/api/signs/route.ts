import { NextResponse } from "next/server";
import { listSignMeta } from "@/lib/signs";

export async function GET() {
  return NextResponse.json({ signs: listSignMeta() });
}
