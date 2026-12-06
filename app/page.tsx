import fs from "fs";
import path from "path";
import Image from "next/image";
import Link from "next/link";
import Nav from "@/app/components/Nav";
import Loader from "@/app/components/Loader";
import CollectionSlider from "@/app/components/CollectionSlider";

function getCollectionImages(): string[] {
  const dir = path.join(process.cwd(), "public", "images", "collection", "26ss");
  try {
    const files = fs
      .readdirSync(dir)
      .filter((f) => /\.(jpe?g|png|webp|gif|avif)$/i.test(f))
      .sort((a, b) => {
        const aIsMain = a.toLowerCase().startsWith("main");
        const bIsMain = b.toLowerCase().startsWith("main");
        if (aIsMain && !bIsMain) return -1;
        if (!aIsMain && bIsMain) return 1;
        const aNum = parseInt(a, 10);
        const bNum = parseInt(b, 10);
        if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum;
        return a.localeCompare(b);
      });
    return files.slice(0, 5).map((f) => `/images/collection/26ss/${f}`);
  } catch {
    return [];
  }
}

function getCoatedImages(): string[] {
  const dir = path.join(process.cwd(), "public", "images", "coated-edition");
  try {
    const files = fs
      .readdirSync(dir)
      .filter((f) => /\.(jpe?g|png|webp|gif|avif)$/i.test(f))
      .sort((a, b) => {
        const aIsMain = a.toLowerCase().startsWith("main");
        const bIsMain = b.toLowerCase().startsWith("main");
        if (aIsMain && !bIsMain) return -1;
        if (!aIsMain && bIsMain) return 1;
        const aNum = parseInt(a, 10);
        const bNum = parseInt(b, 10);
        if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum;
        return a.localeCompare(b);
      });
    return files.slice(0, 5).map((f) => `/images/coated-edition/${f}`);
  } catch {
    return [];
  }
}

function getFirstImage(subfolder: string): string | null {
  const dir = path.join(process.cwd(), "public", "images", "collection", subfolder);
  try {
    const files = fs
      .readdirSync(dir)
      .filter((f) => /\.(jpe?g|png|webp|gif|avif)$/i.test(f));
    const main = files.find((f) => f.toLowerCase().startsWith("main"));
    if (main) return `/images/collection/${subfolder}/${main}`;
    files.sort((a, b) => {
      const aNum = parseInt(a, 10);
      const bNum = parseInt(b, 10);
      if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum;
      return a.localeCompare(b);
    });
    return files.length > 0 ? `/images/collection/${subfolder}/${files[0]}` : null;
  } catch {
    return null;
  }
}

const PLACEHOLDER_COUNT = 4;

export default function Home() {
  const collectionImages = getCollectionImages();
  const coatedImages = getCoatedImages();
  const collectionItems = [
    { label: "1ST SEASON", href: "/collection/1st-season", thumb: getFirstImage("1st") },
    { label: "2ND SEASON", href: "/collection/2nd-season", thumb: getFirstImage("2nd") },
    { label: "RUNWAY",     href: "/collection/runway",     thumb: getFirstImage("runway") },
  ];

  return (
    <>
      <Loader />
      <Nav />
      <main className="bg-black text-white">

        {/* ── 1. Hero ──────────────────────────────────── */}
        {/* スマホ: 全画面 / PC: 左画像 + 右テキスト */}
        <section className="mb-[80px] md:mb-[100px]">

          {/* スマホのみ */}
          <div className="relative h-screen md:hidden">
            <Image
              src="/images/hero.jpg"
              alt="REN KITAGAWA SS2026"
              fill
              className="object-cover object-center"
              quality={100}
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
            <div className="absolute bottom-10 left-6 z-10">
              <p className="font-body font-light text-[8px] tracking-[0.5em] text-white/35 uppercase mb-3">SS 2026</p>
              <h1 className="font-heading leading-[0.85] uppercase text-2xl">REN KITAGAWA</h1>
            </div>
          </div>

          {/* PC: 2カラム */}
          <div className="hidden md:grid md:grid-cols-2 min-h-screen">
            {/* 左: 画像 */}
            <div className="relative">
              <Image
                src="/images/hero.jpg"
                alt="REN KITAGAWA SS2026"
                fill
                className="object-cover object-center"
                quality={100}
                priority
              />
            </div>
            {/* 右: テキスト */}
            <div className="flex flex-col justify-end px-16 pb-16 bg-black">
              <p className="font-body font-light text-[8px] tracking-[0.5em] text-white/35 uppercase mb-4">SS 2026</p>
              <h1 className="font-heading leading-[0.85] uppercase text-5xl mb-8">REN KITAGAWA</h1>
              <p className="font-body font-light text-[10px] tracking-[0.3em] text-white/40 uppercase leading-[2.6]">
                Clothing built from silence.<br />
                Tension held in fabric.<br />
                Noise placed with intention.
              </p>
            </div>
          </div>
        </section>

        {/* ── 2. Sub-hero ──────────────────────────────── */}
        <section className="mb-[80px] md:mb-[100px]">

          {/* スマホのみ */}
          <div className="relative h-screen md:hidden">
            <Image
              src="/images/hero2.jpg"
              alt="REN KITAGAWA"
              fill
              className="object-cover object-top"
              quality={100}
            />
            <div className="absolute bottom-4 left-4 z-10">
              <p className="font-body font-light text-[10px] tracking-[0.28em] text-white/85 uppercase leading-[2.4]">
                Clothing built from silence.<br />
                Tension held in fabric.<br />
                Noise placed with intention.
              </p>
            </div>
          </div>

          {/* PC: 右画像 + 左テキスト (逆順) */}
          <div className="hidden md:grid md:grid-cols-2">
            {/* 左: テキスト */}
            <div className="flex flex-col justify-center px-16 py-24 bg-black">
              <p className="font-body font-light text-[8px] tracking-[0.5em] text-white/25 uppercase mb-6">
                SS 2026 — COLLECTION
              </p>
              <p className="font-body font-light text-[13px] tracking-[0.2em] text-white/60 uppercase leading-[2.8]">
                Frame Jeans<br />
                Flow Jeans<br />
                Coated Edition
              </p>
              <div className="mt-12">
                <Link
                  href="/shop"
                  className="font-body font-light text-[8px] tracking-[0.5em] text-white uppercase border-[0.5px] border-white px-8 py-3 hover:bg-white hover:text-black transition-colors duration-300 inline-block"
                >
                  VIEW SHOP
                </Link>
              </div>
            </div>
            {/* 右: 画像 */}
            <div className="relative aspect-[3/4]">
              <Image
                src="/images/hero2.jpg"
                alt="REN KITAGAWA"
                fill
                className="object-cover object-top"
                quality={100}
              />
            </div>
          </div>
        </section>

        {/* ── 2.5. SHOP ボタン (スマホのみ) ───────────────── */}
        <section className="px-6 pb-16 md:hidden">
          <Link
            href="/shop"
            className="block w-full font-body font-light text-[8px] tracking-[0.5em] text-white uppercase border-[0.5px] border-white py-4 text-center hover:bg-white hover:text-black transition-colors duration-300"
          >
            VIEW SHOP
          </Link>
        </section>

        {/* ── 2.7. COATED EDITION ─────────────────── */}
        <section className="border-t border-white/8 pb-20 md:pb-28">
          <CollectionSlider images={coatedImages} placeholderCount={2} />
          <div className="px-6 md:px-12 pt-14 flex flex-col gap-10">
            <div className="flex flex-col gap-3">
              <h2 className="font-heading leading-[0.85] uppercase tracking-[-0.01em] text-2xl md:text-4xl">
                Coated<br />Edition
              </h2>
              <p className="font-body font-light text-[10px] tracking-[0.3em] text-white/45 uppercase">
                Frame Jeans / Flow Jeans
              </p>
            </div>
            <div className="flex flex-col gap-1.5">
              <p className="font-body font-light text-[11px] tracking-[0.35em] text-white/60 uppercase">
                12.7–12.13 — One Week Only
              </p>
              <p className="font-body font-light text-[11px] tracking-[0.35em] text-white/60 uppercase">
                Online Order
              </p>
            </div>
            <div className="flex justify-center gap-5">
              <Link
                href="/coated-edition"
                className="font-body font-light text-[8px] tracking-[0.5em] text-white uppercase border-[0.5px] border-white px-8 py-3 hover:bg-white hover:text-black transition-colors duration-300"
              >
                MORE
              </Link>
              <Link
                href="/shop"
                className="font-body font-light text-[8px] tracking-[0.5em] text-white uppercase border-[0.5px] border-white px-8 py-3 hover:bg-white hover:text-black transition-colors duration-300"
              >
                VIEW SHOP
              </Link>
            </div>
          </div>
        </section>

        {/* ── 3. SS 2026 ─────────────────── */}
        <section className="pb-16 md:pb-24">
          <div className="px-6 md:px-12 pt-20 md:pt-[80px] mb-10 md:mb-12">
            <p className="font-body font-light text-[10px] tracking-[0.5em] text-white uppercase">
              SS 2026
            </p>
          </div>
          <CollectionSlider images={collectionImages} placeholderCount={PLACEHOLDER_COUNT} />
          <div className="flex justify-center mt-8">
            <Link
              href="/collection/ss2026"
              className="font-body font-light text-[8px] tracking-[0.5em] text-white uppercase border-[0.5px] border-white px-8 py-3 hover:bg-white hover:text-black transition-colors duration-300"
            >
              MORE
            </Link>
          </div>
        </section>

        {/* ── 4. Collection links ───────────────────────── */}
        <section id="collection" className="pt-16 md:pt-20 pb-24 md:pb-40">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px">
            {collectionItems.map(({ label, href, thumb }) => (
              <Link
                key={label}
                href={href}
                className="relative w-full aspect-[3/4] bg-[#0d0d0d] block overflow-hidden group"
              >
                {thumb && (
                  <Image
                    src={thumb}
                    alt={label}
                    fill
                    className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
                    quality={100}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <p className="absolute bottom-5 left-6 font-body font-light text-[8px] tracking-[0.45em] text-white/70 uppercase z-10">
                  {label}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* ── 5. Brand text ────────────────────────────── */}
        <section className="bg-black px-8 md:px-24 py-[120px]">
          <p className="font-body font-light text-sm tracking-[0.1em] text-white/80 leading-loose max-w-xl">
            Born from friction.<br />
            Shaped by restraint.<br />
            Worn by those who understand<br />
            that noise, too, can be quiet.
          </p>
        </section>

        {/* ── 6. Instagram ─────────────────────────────── */}
        <section className="px-6 md:px-12 py-24 md:py-44 flex flex-col items-center text-center gap-6">
          <p className="font-body font-light text-[8px] tracking-[0.5em] text-white/25 uppercase">
            Follow
          </p>
          <a
            href="https://instagram.com/ren_kitagawa__"
            target="_blank"
            rel="noopener noreferrer"
            className="font-heading text-lg md:text-3xl leading-none uppercase text-white hover:opacity-35 transition-opacity duration-500"
          >
            @ren_kitagawa__
          </a>
          <p className="font-body font-light text-[8px] tracking-[0.35em] text-white/20 uppercase">
            Instagram
          </p>
        </section>

        {/* ── 7. Footer ────────────────────────────────── */}
        <footer className="border-t border-white/8 px-6 md:px-12 py-8 md:py-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <p className="font-body font-light text-[8px] tracking-[0.35em] text-white/15 uppercase">
              © 2026 REN KITAGAWA
            </p>
            <div className="flex items-center gap-8 md:gap-10">
              {[
                { label: "Shop",      href: "/shop" },
                { label: "Instagram", href: "https://instagram.com/ren_kitagawa__" },
                { label: "Contact",   href: "/contact" },
              ].map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="font-body font-light text-[8px] tracking-[0.3em] text-white/20 uppercase hover:text-white/60 transition-colors duration-300"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </footer>

      </main>
    </>
  );
}
