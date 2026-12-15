import { NextRequest, NextResponse } from "next/server";
import { getProduct } from "@/lib/products";

type Session = { id: string; metadata?: Record<string, string> };

// 成功した決済（Checkout Session）をページ送りで全件取得
async function fetchCompletedSessions(key: string): Promise<Session[]> {
  const all: Session[] = [];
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
    const data = await res.json() as { data?: Session[]; has_more?: boolean };
    const sessions = data.data ?? [];
    all.push(...sessions);

    if (!data.has_more || sessions.length === 0) break;
    startingAfter = sessions[sessions.length - 1].id;
  }
  return all;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const product = getProduct(slug);

  // 在庫管理しない商品
  if (!product || (product.stock === undefined && !product.colors)) {
    return NextResponse.json({ soldOut: false });
  }

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    return NextResponse.json({ soldOut: false });
  }

  try {
    const target = product.name.trim().toLowerCase();
    const sessions = (await fetchCompletedSessions(key)).filter(
      (s) => s.metadata?.["商品名"]?.trim().toLowerCase() === target
    );

    // カラーごとの在庫
    if (product.colors) {
      const colors: Record<string, { sold: number; stock: number; soldOut: boolean }> = {};
      for (const c of product.colors) {
        const sold = sessions.filter(
          (s) => s.metadata?.["カラー"]?.trim().toUpperCase() === c.name.toUpperCase()
        ).length;
        colors[c.name] = { sold, stock: c.stock, soldOut: sold >= c.stock };
      }
      const soldOut = Object.values(colors).every((c) => c.soldOut);
      return NextResponse.json({ soldOut, colors });
    }

    const sold = sessions.length;
    const soldOut = sold >= (product.stock ?? 1);
    return NextResponse.json({ soldOut, sold, stock: product.stock });
  } catch (e) {
    console.error("[stock]", e);
    return NextResponse.json({ soldOut: false });
  }
}
