import source from "./hotels-source.json";

export interface Hotel {
  slug: string;
  name: string;
  district: string;
  phones: string[];
  addresses: string[];
  sourceRows: number[];
}

function useful(value: string) {
  const text = value.trim();
  return text && !/^(n\/?a|-|nil|none)$/i.test(text) ? text : "";
}

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "hotel";
}

const groups = new Map<string, Hotel>();
for (const row of source) {
  const name = useful(row.name);
  if (!name) continue;
  const district = useful(row.district) || "Location not specified";
  const key = `${name.toLowerCase().replace(/\s+/g, " ")}|${district.toLowerCase()}`;
  const current = groups.get(key) || {
    slug: `${slugify(name)}-${slugify(district)}-${row.number}`,
    name, district, phones: [], addresses: [], sourceRows: []
  };
  const add = (list: string[], value: string) => { const item = useful(value); if (item && !list.includes(item)) list.push(item); };
  add(current.phones, row.phone);
  add(current.addresses, row.address);
  current.sourceRows.push(Number(row.number));
  groups.set(key, current);
}

export const hotels = Array.from(groups.values()).sort((a, b) => a.name.localeCompare(b.name));
export const hotelDistricts = Array.from(new Set(hotels.map((hotel) => hotel.district))).sort();
export const getHotel = (slug: string) => hotels.find((hotel) => hotel.slug === slug);

// Independent sources are added only where the property's identity has been checked.
export const hotelSources: Record<string, { description: string; label: string; url: string }> = {
  "broq resort|skardu": { description: "BROQ describes its resort as being in Hussainabad Broq Village, Skardu.", label: "BROQ Resort official website", url: "https://broq.pk/" },
  "lokal rooms x skardu (katpana retreat)|skardu": { description: "The Gilgit-Baltistan tourism directory lists this property as LOKAL Rooms x Skardu (Katpana Retreat).", label: "Gilgit-Baltistan tourism directory", url: "https://www.dtsgb.gog.pk/directory/hotels/1847" },
  "serena altit fort residence|hunza": { description: "Serena places this heritage residence at Altit Fort in Hunza.", label: "Serena Altit Fort official website", url: "https://www.serenahotels.com/altit-fort" },
  "hunza serena hotel|hunza": { description: "Serena places this hotel in Karimabad, Hunza.", label: "Hunza Serena Hotel official website", url: "https://www.serenahotels.com/hunza" },
  "sost serena hotel|hunza": { description: "Serena places this hotel in Lower Sost, Gojal, Hunza.", label: "Sost Serena Hotel official website", url: "https://www.serenahotels.com/sost" },
  "shangrila resort skardu|skardu": { description: "Shangrila Resort is located by Lower Kachura Lake.", label: "Gilgit-Baltistan Tourism Department", url: "https://e-tourism.visitgilgitbaltistan.gov.pk/tourist-destinations/kachura-lake-shangrila-lake" },
  "serena khaplu palace & residence|ghanche": { description: "Serena describes Khaplu Palace as a heritage hotel in a former royal residence.", label: "Serena Khaplu Palace official website", url: "https://www.serenahotels.com/khaplu-palace" },
  "shigar fort residence|shigar": { description: "Serena describes Shigar Fort as a heritage hotel in Shigar Valley.", label: "Serena Shigar Fort official website", url: "https://www.serenahotels.com/shigar-fort" }
};
export function hotelSource(hotel: Hotel) { return hotelSources[`${hotel.name.toLowerCase()}|${hotel.district.toLowerCase()}`]; }
