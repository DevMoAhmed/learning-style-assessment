// Word hunt: glowing things in every place. The player picks der / die / das. Positions live in world.js (SPOTS).
import { SPOTS } from "./world.js";

export const HUNT = {
  bank: ["die", "Bank", "bench (also: bank!)"], muelleimer: ["der", "Mülleimer", "rubbish bin"], baeckerei: ["die", "Bäckerei", "bakery"], treppe: ["die", "Treppe", "stairs"],
  laterne: ["die", "Laterne", "street lamp"], strasse: ["die", "Straße", "street"], haustuer: ["die", "Haustür", "front door"], pflanzkasten: ["der", "Pflanzkasten", "planter"],
  kuehlschrank: ["der", "Kühlschrank", "fridge"], kasse: ["die", "Kasse", "till"], regal: ["das", "Regal", "shelf"],
  sofa: ["das", "Sofa", "sofa"], teppich: ["der", "Teppich", "carpet"], fenster: ["das", "Fenster", "window"], bett: ["das", "Bett", "bed"], stuhl: ["der", "Stuhl", "chair"],
  schalter: ["der", "Schalter", "counter (in an office)"], uhr: ["die", "Uhr", "clock"], stuhlreihe: ["die", "Stuhlreihe", "row of chairs"],
  geldautomat: ["der", "Geldautomat", "cash machine"], prospekt: ["der", "Prospekt", "brochure"], ausgang: ["der", "Ausgang", "exit"],
  bildschirm: ["der", "Bildschirm", "screen"], kuehlschrank2: ["die", "Küche", "kitchen"], fernsehturm: ["der", "Fernsehturm", "TV tower"], schreibtisch: ["der", "Schreibtisch", "desk"],
  kabel: ["das", "Kabel", "cable"], feuerloescher: ["der", "Feuerlöscher", "fire extinguisher"],
  grill: ["der", "Grill", "barbecue"], kuchen: ["der", "Kuchen", "cake"], himmel: ["der", "Himmel", "sky"], gelaender: ["das", "Geländer", "railing"],
};
export const HUNT_AREA = Object.fromEntries(Object.entries(SPOTS).map(([a, l]) => [a, l.map(([id]) => id)]));
