import { NextRequest, NextResponse } from "next/server";
import { getProduct } from "@/lib/products";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const product = getProduct(slug);

  // stock フィールドがない商品は在庫管理不要
  if (!product || product.stock === undefined) {
    return NextResponse.json({ soldOut: false });
  }

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    return NextResponse.json({ soldOut: false });
  }

  try {
    // この商品の成功した決済数を数える（全件をページ送りで確認）
    const target = product.name.toLowerCase();
    let sold = 0;
    let startingAfter: string | undefined;
    for (let page = 0; page < 20; page++) {
      const url = new URL("https://api.stripe.com/v1/checkout/sessions");
      url.searchParams.set("limit", "100");
      url.searchParams.set("status", "complete");
      if (startingAfter) url.searchParams.set("starting_after", startingAfter);

      const res = await fetch(url.toString(), {
        headers: { "Authorization": `Bearer ${key}` },
        cache: "no-store",
      });
      const data = await res.json() as { data?: Array<{ id: string; metadata?: Record<string, string> }>; has_more?: boolean };
      const sessions = data.data ?? [];

      sold += sessions.filter(
        (session) => session.metadata?.["商品名"]?.trim().toLowerCase() === target
      ).length;

      if (!data.has_more || sessions.length === 0) break;
      startingAfter = sessions[sessions.length - 1].id;
    }

    const soldOut = sold >= (product.stock ?? 1);
    return NextResponse.json({ soldOut, sold, stock: product.stock });
  } catch (e) {
    console.error("[stock]", e);
    return NextResponse.json({ soldOut: false });
  }
}
