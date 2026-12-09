import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown } from 'lucide-react';
import PageHero from '../components/PageHero';
import content from '../content/tarieven.json';
import { prijsTekst } from '../prijs';

type PriceTable = (typeof content.tabellen)[number];

function PriceRows({ table }: { table: PriceTable }) {
  return (
    <section id={table.id} className="scroll-mt-40 sm:scroll-mt-44">
      <h2 className="display-lg text-ink">{table.titel}</h2>
      <p className="mt-3 text-ink-soft leading-relaxed max-w-xl">{table.intro}</p>

      <table className="w-full mt-8 text-left border-collapse">
        <caption className="sr-only">Tarieven {table.titel}</caption>
        <thead>
          <tr className="border-b border-ink">
            <th scope="col" className="mono text-[0.625rem] uppercase tracking-[0.16em] text-stone font-medium pb-2.5">
              Pakket
            </th>
            <th scope="col" className="mono text-[0.625rem] uppercase tracking-[0.16em] text-stone font-medium pb-2.5 text-right w-28">
              Prijs
            </th>
          </tr>
        </thead>
        <tbody>
          {table.regels.map((row) => (
            <tr key={row.naam} className="border-b border-hairline align-top">
              <th scope="row" className="py-4 pr-4 font-normal">
                <span className="font-semibold text-ink text-[0.9375rem]">
                  {row.naam}
                  {row.meestGekozen && (
                    <span className="mono ml-2.5 align-middle text-[0.625rem] uppercase tracking-[0.1em] bg-lime text-ink px-1.5 py-0.5">
                      Meest gekozen
                    </span>
                  )}
                </span>
                <span className="block mt-0.5 text-sm text-stone">{prijsTekst(row.toelichting)}</span>
              </th>
              <td className="py-4 text-right">
                {row.link ? (
                  <Link
                    to={row.link}
                    className="mono text-sm text-ink whitespace-nowrap underline decoration-lime decoration-2 underline-offset-4 hover:text-moss transition-colors duration-150 ease-smooth"
                  >
                    Vraag offerte aan
                  </Link>
                ) : (
                  <span className="mono text-lg text-ink whitespace-nowrap">{prijsTekst(row.prijs)}</span>
                )}
                {row.eenheid && <span className="mono block text-[0.6875rem] text-stone mt-0.5">{prijsTekst(row.eenheid)}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}


/** Laagste bedrag in een tabel, voor het "vanaf"-regeltje op de tab. */
function vanaf(table: PriceTable): string | null {
  const bedragen = table.regels
    .map((r) => r.prijs.match(/€\s*([\d.]+)(?:,(\d{1,2}))?/))
    .filter((m): m is RegExpMatchArray => m !== null)
    .map((m) => Number(m[1].replace(/\./g, '')) + (m[2] ? Number(m[2].padEnd(2, '0')) / 100 : 0));
  if (bedragen.length === 0) return null;
  const min = Math.min(...bedragen);
  return `vanaf ${prijsTekst(`€${String(min).replace('.', ',')}`)}`;
}

/** Houdt bij welke tabel nu het hoogst in beeld staat. */
function useActieveTabel(ids: string[]): string {
  const [actief, setActief] = useState(ids[0]);
  useEffect(() => {
    const zichtbaar = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => zichtbaar.set(e.target.id, e.isIntersecting));
        const eerste = ids.find((id) => zichtbaar.get(id));
        if (eerste) setActief(eerste);
      },
      // Alleen de band net onder de plakkende balken telt mee.
      { rootMargin: '-180px 0px -55% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return actief;
}

const tabelIds = content.tabellen.map((t) => t.id);

function SpringNaar({ actief }: { actief: string }) {
  return (
    <nav
      aria-label="Spring naar een tarievengroep"
      className="sticky top-[5.25rem] z-40 border-b border-hairline bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85"
    >
      <div className="max-w-4xl mx-auto px-6 sm:px-10 lg:px-8">
        <ul className="-mx-2 sm:mx-0 grid grid-cols-4">
          {content.tabellen.map((t) => {
            const isActief = t.id === actief;
            const prijs = vanaf(t);
            return (
              <li key={t.id} className="min-w-0">
                <a
                  href={`#${t.id}`}
                  aria-current={isActief ? 'true' : undefined}
                  className={`group relative flex h-full flex-col justify-center gap-0.5 px-2 sm:px-3 py-2.5 sm:py-3.5 transition-colors duration-150 ease-smooth ${
                    isActief ? 'text-ink' : 'text-stone hover:text-ink'
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-[0.8125rem] sm:text-[0.875rem] font-semibold leading-tight whitespace-nowrap">
                    <span className="sm:hidden">{t.tabKort}</span>
                    <span className="hidden sm:inline">{t.tab}</span>
                    <ArrowDown
                      size={12}
                      aria-hidden="true"
                      className={`hidden sm:block shrink-0 transition-[opacity,transform] duration-150 ease-smooth group-hover:translate-y-0.5 ${
                        isActief ? 'opacity-0' : 'opacity-60'
                      }`}
                    />
                  </span>
                  {prijs && <span className="mono text-[0.625rem] sm:text-[0.6875rem] text-stone whitespace-nowrap">{prijs}</span>}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-2 sm:inset-x-3 -bottom-px h-[3px] bg-lime origin-left transition-transform duration-250 ease-smooth ${
                      isActief ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'
                    }`}
                  />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

export default function Tarieven() {
  const actief = useActieveTabel(tabelIds);
  return (
    <div className="bg-paper">
      <PageHero
        eyebrow={content.hero.eyebrow}
        title={content.hero.titel}
        intro={content.hero.intro}
        image={content.hero.foto}
        imageAlt={content.hero.fotoAlt}
      >
        <Link to="/proefdag" className="btn btn-lime">
          Eerst een gratis proefles
        </Link>
      </PageHero>

      {/* Sprongnavigatie. Bewust geen filter: alle tarieven blijven staan,
          deze tabs scrollen alleen naar de juiste tabel. Ze plakken onder de
          navigatie en lichten op bij de tabel die in beeld is. */}
      <SpringNaar actief={actief} />

      {/* Tabellen */}
      <div className="max-w-4xl mx-auto px-6 sm:px-10 lg:px-8 py-20 md:py-24 space-y-20">
        {content.tabellen.map((t) => (
          <PriceRows key={t.id} table={t} />
        ))}
      </div>

      {/* Inbegrepen */}
      <section className="py-16 bg-paper-dim border-y border-hairline">
        <div className="max-w-4xl mx-auto px-6 sm:px-10 lg:px-8">
          <h2 className="mono text-[0.6875rem] uppercase tracking-[0.16em] text-stone mb-5">
            {content.inbegrepenTitel}
          </h2>
          <ul className="grid sm:grid-cols-2 gap-x-10 border-t border-ink">
            {content.inbegrepen.map((item) => (
              <li key={item} className="py-3.5 border-b border-hairline text-[0.9375rem] text-ink-soft">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Praktisch */}
      <section className="py-20 md:py-24">
        <div className="max-w-4xl mx-auto px-6 sm:px-10 lg:px-8">
          <h2 className="display-lg text-ink mb-10">{content.praktischTitel}</h2>
          <div className="grid md:grid-cols-3 gap-x-10">
            {content.praktisch.map((item) => (
              <div key={item.titel} className="border-t-2 border-ink pt-4">
                <h3 className="display-md text-ink">{item.titel}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone">{item.tekst}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 border border-hairline p-8 md:p-10 flex flex-col md:flex-row md:items-center gap-6 justify-between">
            <div className="max-w-lg">
              <h3 className="display-md text-ink">{content.twijfel.titel}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone">{content.twijfel.tekst}</p>
            </div>
            <Link to="/proefdag" className="btn btn-primary flex-shrink-0">
              Boek een gratis proefles
            </Link>
          </div>
        </div>
      </section>

      {/* Afsluiter */}
      <section className="bg-ink text-paper py-20 md:py-24">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="display-lg">{content.afsluiter.titel}</h2>
          <p className="mt-6 text-paper/65 leading-relaxed max-w-xl mx-auto">
            {content.afsluiter.tekst}
          </p>
          <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/proefdag" className="btn btn-lime justify-center">
              Boek je eerste training
            </Link>
            <Link to="/contact" className="btn btn-outline-light justify-center">
              Neem contact op
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
