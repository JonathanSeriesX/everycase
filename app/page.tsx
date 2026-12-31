import type { Metadata } from "next";
import {
  HOME_CARDS,
  getGroup,
  getPage,
  getTopPage,
  getHeroCase,
  getGroupHeroCase,
  getHomePrefetchImageCodes,
} from "../lib/catalogue";
import { getProsePage } from "../lib/notes";
import { everypreviewUrl } from "../lib/imageCdn";
import MdxContent from "../components/MdxContent";
import NavCard, { CardGrid } from "../components/NavCard";
import PrefetchImages from "../components/PrefetchImages.client";
import AvifCallout from "../components/AvifCallout.client";

export const metadata: Metadata = {
  title: { absolute: "Finest Woven" },
};

export const ensureStatic = "navigation";

export default async function HomePage() {
  const intro = await getProsePage("index");
  return (
    <div data-pagefind-body>
      <MdxContent Content={intro?.Content} />
      <AvifCallout />
      <CardGrid>
        {HOME_CARDS.map((card) => {
          if (card.page !== undefined) {
            const page = card.group
              ? getPage(card.group, card.page)
              : getTopPage(card.page);
            if (!page) {
              throw new Error(
                `home: HOME_CARDS names unknown page "${card.page}"`,
              );
            }
            return (
              <NavCard
                key={card.page}
                href={
                  card.group ? `/${card.group}/${page.slug}` : `/${page.slug}`
                }
                title={page.title}
                subtitle={page.blurb}
                heroCase={getHeroCase(page)}
                image={page.image}
                appleFallback
              />
            );
          }
          const group = getGroup(card.group);
          if (!group) {
            throw new Error(
              `home: HOME_CARDS names unknown group "${card.group}"`,
            );
          }
          return (
            <NavCard
              key={card.group}
              href={`/${group.slug}`}
              title={group.title}
              subtitle={group.blurb}
              heroCase={getGroupHeroCase(group)}
              image={group.image}
              appleFallback
            />
          );
        })}
      </CardGrid>
      {/* After this page has loaded, warm the cache with the first images of
          each destination card so the next click renders instantly. */}
      <PrefetchImages urls={getHomePrefetchImageCodes().map(everypreviewUrl)} />
    </div>
  );
}
