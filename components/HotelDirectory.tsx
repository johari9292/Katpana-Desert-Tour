"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Hotel } from "@/data/hotels";

export default function HotelDirectory({ hotels, districts }: { hotels: Hotel[]; districts: string[] }) {
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState("");
  const matches = useMemo(() => {
    const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return hotels.filter((hotel) => (!district || hotel.district === district) && terms.every((term) => `${hotel.name} ${hotel.district}`.toLowerCase().includes(term)));
  }, [hotels, query, district]);
  return <div>
    <div className="grid gap-4 rounded-2xl border border-skardu-mist bg-skardu-stone/65 p-5 md:grid-cols-2">
      <label className="grid gap-2 text-sm font-bold text-skardu-snow" htmlFor="hotel-search">Search by hotel or place
        <input id="hotel-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try Skardu or Hunza" className="min-h-12 rounded-lg border border-skardu-control bg-skardu-void px-4 text-base text-skardu-snow" />
      </label>
      <label className="grid gap-2 text-sm font-bold text-skardu-snow" htmlFor="hotel-district">District
        <select id="hotel-district" value={district} onChange={(event) => setDistrict(event.target.value)} className="min-h-12 rounded-lg border border-skardu-control bg-skardu-void px-4 text-base text-skardu-snow"><option value="">All districts</option>{districts.map((item) => <option key={item} value={item}>{item}</option>)}</select>
      </label>
    </div>
    <p className="mt-6 text-sm text-skardu-ash" aria-live="polite">Showing {matches.length} {matches.length === 1 ? "property" : "properties"}</p>
    {matches.length ? <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{matches.map((hotel) => <Link key={hotel.slug} href={`/hotels/${hotel.slug}/`} className="rounded-2xl border border-skardu-mist bg-skardu-stone/65 p-5 transition hover:border-skardu-gold focus-visible:outline focus-visible:outline-skardu-gold"><span className="text-xs font-black uppercase tracking-[0.16em] text-skardu-gold">{hotel.district}</span><h2 className="mt-3 font-display text-3xl font-bold text-skardu-snow">{hotel.name}</h2><p className="mt-3 text-sm leading-6 text-skardu-ash">View listing details and contact information</p></Link>)}</div> : <p className="mt-6 text-skardu-ash">No properties match. Try another name or district.</p>}
  </div>;
}
