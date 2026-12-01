"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";
import type { Hotel } from "@/data/hotels";
import { hotelPhoto } from "@/data/hotel-evidence";
import { type HotelCopy } from "@/lib/hotel-copy";
import { localePath, type Locale } from "@/lib/i18n/config";

export default function HotelDirectory({ hotels, districts, locale, copy }: { hotels: Hotel[]; districts: string[]; locale: Locale; copy: HotelCopy }) {
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState("");
  const matches = useMemo(() => {
    const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return hotels.filter((hotel) => (!district || hotel.district === district) && terms.every((term) => `${hotel.name} ${hotel.district}`.toLowerCase().includes(term)));
  }, [hotels, query, district]);
  return <div>
    <div className="grid gap-4 rounded-2xl border border-skardu-mist bg-skardu-stone/65 p-5 md:grid-cols-2">
      <label className="grid gap-2 text-sm font-bold text-skardu-snow" htmlFor="hotel-search">{copy.search}
        <input id="hotel-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={copy.searchPlaceholder} className="min-h-12 rounded-lg border border-skardu-control bg-skardu-void px-4 text-base text-skardu-snow" />
      </label>
      <label className="grid gap-2 text-sm font-bold text-skardu-snow" htmlFor="hotel-district">{copy.district}
        <select id="hotel-district" value={district} onChange={(event) => setDistrict(event.target.value)} className="min-h-12 rounded-lg border border-skardu-control bg-skardu-void px-4 text-base text-skardu-snow"><option value="">{copy.allDistricts}</option>{districts.map((item) => <option key={item} value={item}>{item === "Location not specified" ? copy.locationUnknown : item}</option>)}</select>
      </label>
    </div>
    <p className="mt-6 text-sm text-skardu-ash" aria-live="polite">{copy.showing}: {matches.length}</p>
    {matches.length ? <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{matches.map((hotel) => { const photo = hotelPhoto(hotel); return <Link key={hotel.slug} href={localePath(locale, `/hotels/${hotel.slug}/`)} className="rounded-2xl border border-skardu-mist bg-skardu-stone/65 p-5 transition hover:border-skardu-gold focus-visible:outline focus-visible:outline-skardu-gold">{photo && <><Image src={photo.src} alt={photo.title} width={640} height={420} className="mb-2 aspect-[4/3] w-full rounded-xl object-cover" /><span className="mb-3 block text-xs text-skardu-ash">© {photo.author} · {photo.licence}</span></>}<span className="text-xs font-black uppercase tracking-[0.16em] text-skardu-gold">{hotel.district === "Location not specified" ? copy.locationUnknown : hotel.district}</span><h2 className="mt-3 font-display text-3xl font-bold text-skardu-snow">{hotel.name}</h2><p className="mt-3 text-sm leading-6 text-skardu-ash">{copy.viewListing}</p></Link>; })}</div> : <p className="mt-6 text-skardu-ash">{copy.noResults}</p>}
  </div>;
}
