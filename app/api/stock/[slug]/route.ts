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
    // この商品の成功した決済数を取得
    const url = new URL("https://api.stripe.com/v1/checkout/sessions");
    url.searchParams.set("limit", "10");
    url.searchParams.set("status", "complete");

    const res = await fetch(url.toString(), {
      headers: { "Authorization": `Bearer ${key}` },
    });
    const data = await res.json() as { data: Array<{ metadata?: Record<string, string> }> };

    const sold = (data.data ?? []).filter(
      (session) => session.metadata?.["商品名"]?.toLowerCase().includes(product.name.toLowerCase())
    ).length;

    const soldOut = sold >= (product.stock ?? 1);
    return NextResponse.json({ soldOut, sold, stock: product.stock });
  } catch (e) {
    console.error("[stock]", e);
    return NextResponse.json({ soldOut: false });
  }
}
