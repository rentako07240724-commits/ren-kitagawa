import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const key = process.env.STRIPE_SECRET_KEY;

  if (!key || !key.startsWith("sk_")) {
    return NextResponse.json(
      { error: "Stripe secret key is not configured." },
      { status: 500 }
    );
  }

  try {
    const { priceId, size, product, amount, slug, color } = await req.json();

    const proto = req.headers.get("x-forwarded-proto") ?? "https";
    const host  = req.headers.get("host") ?? "ren-kitagawa.vercel.app";
    const base  = `${proto}://${host}`;

    // 在庫チェック（stock フィールドがある商品のみ）
    if (slug) {
      const { getProduct } = await import("@/lib/products");
      const productData = getProduct(slug);
      // 販売期間外の注文は受け付けない
      if (productData?.saleWindowStart && productData?.saleWindowEnd) {
        const now = Date.now();
        if (now < new Date(productData.saleWindowStart).getTime() || now >= new Date(productData.saleWindowEnd).getTime()) {
          return NextResponse.json({ error: "販売期間外です。" }, { status: 403 });
        }
      }
      if (productData?.colors && !color) {
        return NextResponse.json({ error: "カラーを選択してください。" }, { status: 400 });
      }
      if (productData && (productData.stock !== undefined || productData.colors)) {
        const stockUrl = new URL("/api/stock/" + slug, `${proto}://${host}`);
        const stockRes = await fetch(stockUrl.toString());
        const stockData = await stockRes.json() as { soldOut: boolean; colors?: Record<string, { soldOut: boolean }> };
        const colorSoldOut = color && stockData.colors ? stockData.colors[color]?.soldOut === true : false;
        if (stockData.soldOut || colorSoldOut) {
          return NextResponse.json({ error: "SOLD_OUT" }, { status: 409 });
        }
      }
    }

    // 銀行振込(customer_balance)に必要なカスタマーを事前作成
    const customerRes = await fetch("https://api.stripe.com/v1/customers", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${key}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });
    const customerData = await customerRes.json() as { id?: string };
    const customerId = customerData.id;

    const params = new URLSearchParams();
    params.append("payment_method_types[]", "card");
    params.append("payment_method_types[]", "customer_balance");
    params.append("payment_method_types[]", "paypay");
    params.append("payment_method_options[customer_balance][funding_type]", "bank_transfer");
    params.append("payment_method_options[customer_balance][bank_transfer][type]", "jp_bank_transfer");
    if (customerId) params.append("customer", customerId);
    // 商品名にサイズを含めてCheckout画面に表示
    const productLabel = product && color ? `${product} / ${color}` : product;
    const lineItemName = productLabel && size ? `${productLabel} (サイズ: ${size})` : (productLabel ?? "REN KITAGAWA");
    if (amount) {
      params.append("line_items[0][price_data][currency]", "jpy");
      params.append("line_items[0][price_data][product_data][name]", lineItemName);
      params.append("line_items[0][price_data][unit_amount]", String(amount));
    } else {
      params.append("line_items[0][price]", priceId);
    }
    params.append("line_items[0][quantity]", "1");
    params.append("mode", "payment");
    params.append("success_url", `${base}/shop?success=1`);
    params.append("cancel_url",  `${base}/shop`);
    params.append("shipping_address_collection[allowed_countries][]", "JP");
    params.append("phone_number_collection[enabled]", "true");
    params.append("billing_address_collection", "required");
    if (size) {
      params.append("metadata[サイズ]", size);
    }
    if (product) {
      params.append("metadata[商品名]", product);
    }
    if (color) {
      params.append("metadata[カラー]", color);
    }
    // PaymentIntent にも同じメタデータを付与（取引一覧・明細に反映）
    const description = productLabel && size ? `${productLabel} (サイズ: ${size})` : (productLabel ?? undefined);
    if (description) {
      params.append("payment_intent_data[description]", description);
    }
    if (size) {
      params.append("payment_intent_data[metadata][サイズ]", size);
    }
    if (product) {
      params.append("payment_intent_data[metadata][商品名]", product);
    }
    if (color) {
      params.append("payment_intent_data[metadata][カラー]", color);
    }

    const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${key}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const data = await stripeRes.json() as { url?: string; error?: { message: string } };

    if (!stripeRes.ok || data.error) {
      const msg = data.error?.message ?? "Stripe API error";
      console.error("[checkout] Stripe API error:", msg);
      return NextResponse.json({ error: msg }, { status: 500 });
    }

    return NextResponse.json({ url: data.url });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[checkout] unexpected error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
