import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import type { HeroCase } from "../lib/catalogue";
import { everypreviewUrl } from "../lib/imageCdn";
import CaseImage from "./CaseImage.client";
import styles from "../styles/VerticalCarousel.module.css";

interface NavCardProps {
  href: string;
  title: string;
  subtitle?: string;
  heroCase?: HeroCase | null;
  /** Full image URL override; wins over the hero case's artwork. */
  image?: string;
  appleFallback?: boolean;
}

// Navigation cards (home → group → model page) reuse the case-card shell so
// the drill-down feels like one continuous surface. No SKU/season badges —
// just an image and a title.
export default function NavCard({
  href,
  title,
  subtitle,
  heroCase,
  image,
  appleFallback,
}: NavCardProps) {
  const code = (heroCase?.alt_thumbnail || heroCase?.SKU || "").trim();
  const src = image ?? (code ? everypreviewUrl(code) : null);
  // The trailing space after </article> keeps naive text extractors from
  // gluing this card's subtitle to the next card's title ("BumpersiPad");
  // the grid/flex parents ignore whitespace-only text nodes.
  return (
    <>
      <article className={styles.caseCard}>
        <Link href={href} className={styles.cardLink}>
          <div className={styles.imageShell}>
            {appleFallback && image === undefined ? (
              <CaseImage code={code} priority />
            ) : (
              src && (
                <Image
                  src={src}
                  width={512}
                  height={512}
                  alt=""
                  className={styles.image}
                  unoptimized
                  loading="eager"
                />
              )
            )}
          </div>
          <strong className={`${styles.caseTitle} ${styles.linkTitle}`}>
            {title}
          </strong>
          {/* Explicit space: scrapers join adjacent inline tags without CSS, so
            without it Google renders "iPhoneCases, Sleeves…". Flex layout
            ignores whitespace-only text nodes, so nothing shifts visually. */}
          {subtitle && (
            <>
              {" "}
              <span className={styles.navCardSubtitle}>{subtitle}</span>
            </>
          )}
        </Link>
      </article>{" "}
    </>
  );
}

export function CardGrid({ children }: { children: ReactNode }) {
  return (
    <div className={styles.carouselWrapper}>
      <div className={styles.cardTrack}>{children}</div>
    </div>
  );
}
