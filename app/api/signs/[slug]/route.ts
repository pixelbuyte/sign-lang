import { NextResponse } from "next/server";
import { getSignBySlug } from "@/lib/signs";

type Props = { params: Promise<{ slug: string }> };

export async function GET(_req: Request, { params }: Props) {
  const { slug } = await params;
  const sign = getSignBySlug(slug);
  if (!sign) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(sign);
}
