import type { Hotel } from "./hotels";

type Photograph = { src: string; title: string; author: string; source: string; licence: string; licenceUrl: string };
const photos: Record<string, Photograph> = {
  "eagles nest hotel|hunza": { src: "/images/hotels/eagles-nest-hunza.jpg", title: "Eagles Nest Hotel, Hunza", author: "Urooj", source: "https://commons.wikimedia.org/wiki/File:Eagles_Nest_Hotel,_Hunza_Gilgit-Baltistan.jpg", licence: "CC BY-SA 3.0", licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/" },
  "shangrila resort skardu|skardu": { src: "/images/hotels/shangrila-skardu.jpg", title: "Shangrila Resort, Skardu", author: "Yasiracca1st", source: "https://commons.wikimedia.org/wiki/File:Shangrilaa.jpg", licence: "CC BY-SA 4.0", licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  "shigar fort residence|shigar": { src: "/images/places/shigar-fort-valley.jpg", title: "Shigar Fort", author: "ZILL NIAZI", source: "https://commons.wikimedia.org/wiki/File:Shigar_Fort_by_ZILL_NIAZI_22.jpg", licence: "CC BY-SA 4.0", licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  "serena khaplu palace & residence|ghanche": { src: "/images/places/khaplu-palace.jpg", title: "Khaplu Palace", author: "Muhammad Ashar", source: "https://commons.wikimedia.org/wiki/File:View_of_main_entrance_of_Khaplu_Palace.jpg", licence: "CC BY-SA 3.0", licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/" }
};
export function hotelPhoto(hotel: Hotel) {
  let name = hotel.name.toLowerCase().replace(/['’,]/g, "").replace(/\s+/g, " ").trim();
  if (name === "eagle nest hotel") name = "eagles nest hotel";
  return photos[`${name}|${hotel.district.toLowerCase()}`];
}

// These are locality descriptions supported by the linked operator sources, not coordinates.
const places: Record<string, string> = {
  "broq resort|skardu": "Hussainabad Broq Village, Skardu",
  "serena altit fort residence|hunza": "Altit, Hunza",
  "hunza serena hotel|hunza": "Karimabad, Hunza",
  "sost serena hotel|hunza": "Lower Sost, Gojal, Hunza",
  "shangrila resort skardu|skardu": "Lower Kachura Lake, Skardu",
  "serena khaplu palace & residence|ghanche": "Khaplu, Ghanche",
  "shigar fort residence|shigar": "Shigar Valley, Shigar"
};
export function hotelLocality(hotel: Hotel) { return places[`${hotel.name.toLowerCase()}|${hotel.district.toLowerCase()}`]; }
