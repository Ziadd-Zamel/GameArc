"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { KeyValue, KeyValueRow } from "@/components/ui/key-value";
import { SectionHeading } from "@/components/ui/section-heading";

/** Steam's language names → codes, so each shows in the page's own language */
const LANGUAGES: Record<string, string> = {
  Arabic: "ar",
  Bulgarian: "bg",
  "Simplified Chinese": "zh-Hans",
  "Traditional Chinese": "zh-Hant",
  Czech: "cs",
  Danish: "da",
  Dutch: "nl",
  English: "en",
  Finnish: "fi",
  French: "fr",
  German: "de",
  Greek: "el",
  Hungarian: "hu",
  Indonesian: "id",
  Italian: "it",
  Japanese: "ja",
  Korean: "ko",
  Norwegian: "no",
  Polish: "pl",
  "Portuguese - Portugal": "pt-PT",
  "Portuguese - Brazil": "pt-BR",
  Romanian: "ro",
  Russian: "ru",
  "Spanish - Spain": "es",
  "Spanish - Latin America": "es-419",
  Swedish: "sv",
  Thai: "th",
  Turkish: "tr",
  Ukrainian: "uk",
  Vietnamese: "vi",
};

/** What buyers check before buying a PC game: language, players, age, reviews, and whether their computer runs it */
export function GameDetails({ info }: { info: StoreGameInfo }) {
  const t = useTranslations("Store.product.game");
  const format = useFormatter();
  const locale = useLocale();
  const names = new Intl.DisplayNames(locale, { type: "language" });

  const list = (items: string[]) => items.join(t("comma"));
  const arabic = info.languages.find((l) => l.name === "Arabic");
  const others = info.languages.filter((l) => l !== arabic);
  const systems = (["windows", "mac", "linux"] as const).filter((p) => info.platforms[p]);
  const facts: [string, React.ReactNode][] = [
    [t("modes"), info.modes.length ? list(info.modes.map((m) => t(`mode.${m}`))) : null],
    [t("reviews"), info.reviews ? t("reviewsValue", info.reviews) : null],
    [t("metacritic"), info.metacritic ? <bdi dir="ltr">{info.metacritic}/100</bdi> : null],
    [t("age"), info.pegi ? t("ageValue", { age: info.pegi }) : null],
    [t("controller"), info.controller ? t(`controllerValue.${info.controller}`) : null],
    [t("systems"), list(systems.map((s) => t(`system.${s}`)))],
    [t("developer"), info.developers.length ? <bdi>{info.developers.join(", ")}</bdi> : null],
    [
      t("released"),
      info.releasedOn
        ? format.dateTime(new Date(`${info.releasedOn}T12:00:00Z`), {
            day: "numeric",
            month: "long",
            year: "numeric",
          })
        : null,
    ],
  ];
  const specs = [
    { title: t("minimum"), rows: info.minimum },
    { title: t("recommended"), rows: info.recommended },
  ].filter((s) => s.rows.length);

  return (
    <section aria-labelledby="game-h" className="mx-auto flex w-full max-w-[900px] flex-col gap-3.5">
      <SectionHeading id="game-h" title={t("details")} />
      <Card className="px-5 py-2">
        <KeyValue>
          {info.languages.length ? (
            <KeyValueRow label={t("arabic")}>
              <Badge tone={arabic ? "success" : "neutral"}>
                {t(arabic ? (arabic.audio ? "arabicFull" : "arabicText") : "arabicNone")}
              </Badge>
            </KeyValueRow>
          ) : null}
          {facts.map(([label, value]) =>
            value ? (
              <KeyValueRow key={label} label={label}>
                {value}
              </KeyValueRow>
            ) : null,
          )}
          {others.length ? (
            <KeyValueRow label={t("languages")}>
              <span className="text-[14px] leading-[1.7] font-medium">
                {list(
                  others.map((l) => (LANGUAGES[l.name] ? (names.of(LANGUAGES[l.name]) ?? l.name) : l.name)),
                )}
              </span>
            </KeyValueRow>
          ) : null}
        </KeyValue>
      </Card>

      {specs.length ? (
        <>
          <SectionHeading as="h3" title={t("pc")} subtitle={t("pcHint")} className="mt-4" />
          <div className="grid gap-3.5 min-[861px]:grid-cols-2">
            {specs.map(({ title, rows }) => (
              <Card key={title} className="gap-1 px-5 py-4">
                <h4 className="text-[16px] font-bold text-fg-strong">{title}</h4>
                <dl className="flex flex-col">
                  {rows.map((r) => (
                    <div
                      key={r.part}
                      className="border-b border-dashed border-line-subtle py-2.5 last:border-b-0 last:pb-0"
                    >
                      <dt className="text-[13px] text-fg-muted">{t(`part.${r.part}`)}</dt>
                      {/* Steam writes these in English */}
                      <dd
                        dir="ltr"
                        lang="en"
                        className="text-[14px] leading-[1.6] font-semibold [overflow-wrap:anywhere] text-fg-strong rtl:text-right"
                      >
                        {r.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Card>
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
