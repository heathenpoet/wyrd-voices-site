// What members see. While this GitHub repo is public, keep only placeholders in here.
export type Track = { part: string; src: string };
export type Song = { title: string; by: string; from?: string; note?: string; tracks?: Track[] };
export type Data = {
  term: { name: string; dates: string[]; note?: string; songs: Song[] };
  past: { term: string; photo?: { src: string; alt: string; credit: string }; songs: Song[] }[];
  concerts: { title: string; date: string; venue: string; set: string[]; photos?: { src: string; alt: string }[]; credit?: string }[];
};
export const data: Data = {
  term: { name: "This term", dates: ["2027-01-05"], songs: [{ title: "Song title", by: "Songwriter" }] },
  past: [{ term: "Last term", songs: [{ title: "Song title", by: "Songwriter" }] }],
  concerts: [{ title: "Concert title", date: "2026-12-19", venue: "Venue", set: ["Song title"] }],
};
