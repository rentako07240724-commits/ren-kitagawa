"use client";

import { useState, useEffect } from "react";

const DEFAULT_ORDER_NOTE = "受注生産のため、発送まで1〜2週間ほどお時間をいただきます。";

type Props = {
  priceId: string;
  sizes: string[];
  orderNote?: string;
  productName: string;
  productPrice: number;
  saleWindowStart?: string;
  saleWindowEnd?: string;
  stock?: number;
  slug?: string;
  colors?: { name: string; stock: number }[];
  preSaleNote?: string;
};

export default function SizeSelector({ priceId, sizes, orderNote, productName, productPrice, saleWindowStart, saleWindowEnd, stock, slug, colors, preSaleNote }: Props) {
  const isOneSize = sizes.length === 1 && sizes[0] === "ONE SIZE";
  const hasColors = !!colors && colors.length > 0;
  const tracksStock = stock !== undefined || hasColors;

  // ONE SIZE は自動選択
  const [selectedSize, setSelectedSize] = useState<string | null>(
    isOneSize ? "ONE SIZE" : null
  );
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [soldOut, setSoldOut] = useState(false);
  const [stockChecked, setStockChecked] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [soldOutColors, setSoldOutColors] = useState<string[]>([]);

  useEffect(() => {
    setNow(new Date());
  }, []);

  // 在庫チェック（stock フィールドがある商品のみ）
  useEffect(() => {
    if (!tracksStock || !slug) {
      setStockChecked(true);
      return;
    }
    fetch(`/api/stock/${slug}`)
      .then((r) => r.json())
      .then((d: { soldOut: boolean; colors?: Record<string, { soldOut: boolean }> }) => {
        setSoldOut(d.soldOut);
        if (d.colors) {
          setSoldOutColors(Object.entries(d.colors).filter(([, c]) => c.soldOut).map(([name]) => name));
        }
        setStockChecked(true);
      })
      .catch(() => setStockChecked(true));
  }, [tracksStock, slug]);

  // 販売ウィンドウチェック
  let orderAllowed = true;
  let showPreSaleNote = false;
  if (saleWindowStart && saleWindowEnd && now) {
    const start = new Date(saleWindowStart);
    const end   = new Date(saleWindowEnd);
    if (now < start) {
      orderAllowed = false;
      showPreSaleNote = true;
    } else if (now >= end) {
      orderAllowed = false;
    }
  }

  const handleOrder = async () => {
    if (!selectedSize) return;
    if (hasColors && !selectedColor) return;
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId, size: selectedSize, product: productName, amount: productPrice, slug, color: selectedColor ?? undefined }),
      });
      const { url, error } = await res.json();
      if (error === "SOLD_OUT") {
        if (hasColors && selectedColor) {
          const next = [...soldOutColors, selectedColor];
          setSoldOutColors(next);
          setSelectedColor(null);
          if (colors!.every((c) => next.includes(c.name))) setSoldOut(true);
        } else {
          setSoldOut(true);
        }
        setLoading(false);
        return;
      }
      if (error) throw new Error(error);
      window.location.href = url;
    } catch (e) {
      console.error(e);
      alert("決済の開始に失敗しました。しばらくしてから再度お試しください。");
      setLoading(false);
    }
  };

  // SOLD OUT 表示
  if (tracksStock && (!stockChecked || soldOut)) {
    if (!stockChecked) {
      return (
        <div className="flex flex-col gap-7">
          <div className="w-full py-4 text-center">
            <span className="font-body font-light text-[8px] tracking-[0.5em] text-white/20 uppercase">
              ...
            </span>
          </div>
        </div>
      );
    }
    if (soldOut) {
      return (
        <div className="flex flex-col gap-7">
          <div className="w-full font-body font-light text-[8px] tracking-[0.5em] text-white/30 uppercase border-[0.5px] border-white/20 py-4 text-center">
            SOLD OUT
          </div>
          <p className="font-body font-light text-[8px] tracking-[0.35em] text-white/30 leading-[2]">
            この商品は完売しました。
          </p>
        </div>
      );
    }
  }

  return (
    <div className="flex flex-col gap-7">

      {/* Color */}
      {hasColors && (
        <div>
          <p className="font-body font-light text-[8px] tracking-[0.45em] text-white/30 uppercase mb-4">
            Color
          </p>
          <div className="flex flex-wrap gap-3">
            {colors!.map((c) => {
              const out = soldOutColors.includes(c.name);
              return (
                <button
                  key={c.name}
                  onClick={() => !out && setSelectedColor(c.name)}
                  disabled={out}
                  className={`font-body font-light text-[9px] tracking-[0.2em] uppercase border-[0.5px] px-5 h-10 transition-colors duration-200 ${
                    out
                      ? "border-white/15 text-white/25 line-through cursor-not-allowed"
                      : selectedColor === c.name
                        ? "border-white bg-white text-black"
                        : "border-white/30 text-white/50 hover:border-white hover:text-white"
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
          {soldOutColors.length > 0 && (
            <p className="font-body font-light text-[8px] tracking-[0.3em] text-white/30 uppercase mt-3">
              {soldOutColors.join(" / ")} — Sold out
            </p>
          )}
          {!selectedColor && soldOutColors.length === 0 && (
            <p className="font-body font-light text-[8px] tracking-[0.3em] text-white/20 uppercase mt-3">
              Please select a color
            </p>
          )}
        </div>
      )}

      {/* Size label */}
      <div>
        <p className="font-body font-light text-[8px] tracking-[0.45em] text-white/30 uppercase mb-4">
          Size
        </p>

        {isOneSize ? (
          /* ONE SIZE — 選択済み表示 */
          <div className="border-[0.5px] border-white px-5 py-2.5 w-fit">
            <span className="font-body font-light text-[9px] tracking-[0.3em] text-white uppercase">
              ONE SIZE
            </span>
          </div>
        ) : (
          /* S / M / L / XL */
          <div className="flex flex-wrap gap-3">
            {sizes.map((size) => (
              <button
                key={size}
                onClick={() => setSelectedSize(size)}
                className={`font-body font-light text-[9px] tracking-[0.2em] uppercase border-[0.5px] w-12 h-10 transition-colors duration-200 ${
                  selectedSize === size
                    ? "border-white bg-white text-black"
                    : "border-white/30 text-white/50 hover:border-white hover:text-white"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        )}

        {!isOneSize && !selectedSize && (
          <p className="font-body font-light text-[8px] tracking-[0.3em] text-white/20 uppercase mt-3">
            Please select a size
          </p>
        )}
      </div>

      {/* 注意書き */}
      <p className="font-body font-light text-[8px] tracking-[0.35em] text-white/60 leading-[2]">
        {orderNote ?? DEFAULT_ORDER_NOTE}
      </p>

      {/* ORDER — full width */}
      <button
        onClick={handleOrder}
        disabled={!selectedSize || (hasColors && !selectedColor) || loading || !orderAllowed}
        className="w-full font-body font-light text-[8px] tracking-[0.5em] text-white uppercase bg-black border-[0.5px] border-white py-4 hover:bg-white hover:text-black transition-colors duration-300 disabled:opacity-25 disabled:cursor-not-allowed"
      >
        {loading ? "..." : "ORDER"}
      </button>

      {showPreSaleNote && (
        <p className="font-body font-light text-[8px] tracking-[0.4em] text-white/40 uppercase text-center -mt-3">
          {preSaleNote ?? "12.7–12.13 — ONE WEEK ONLY"}
        </p>
      )}

    </div>
  );
}
