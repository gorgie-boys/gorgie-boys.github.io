// How much of everything there is, [computer, phone]: the one place to turn the city up or down.
// A phone is whatever the start page takes for one (LD.phone); ?lite and ?full in the address overrule it.
export const PHN=window.LD&&LD.phone!==undefined?!/[?&]full/.test(location.search)&&!!LD.phone||/[?&]lite/.test(location.search):matchMedia('(pointer:coarse)').matches;
const f=(a,b)=>PHN?b:a;
export const FEW={
  faces:f(14,6),    // different bodies in a district; .6 to 1.5 MB each to download
  fest:f(17,6),     // the same on the High Street, where the festival is
  folk:f(86,12),    // people about, within some 80 m. Whoever has a fixed place (stewards, cafe tables, the rings) comes on top
  match:f(190,124),  // round Tynecastle on a match day, all of them walking there
  crowd:f(210,24),  // the same on the High Street
  gap:f(.14,.62),   // how much of the rings round the performers stays empty
  near:f(10,3),     // so many of the nearest are whole bodies with fingers and a face, within 13 m
  spare:f(24,6),    // whole bodies kept for the next one
  first:f(8,5),     // so many of them are there when the curtain goes up
  crew:f(8,2),      // bodies loaded only for rivals and mates
  cars:f(19,6),     // vehicles on the move
  pic:f(512,256),   // the picture of a far-off body, pixels
  layers:f(24,16),  // how many such pictures there is room for
  most:f(72,40)};   // most people with the same body at a time
