// Per item shipping for Shopify: turns "each item costs X to send" into weight ranges.
// Packaging is allowed for in three ways (not added, added once, added for every item),
// so a range is only given when all three land in the same row.
function perItemShipping({ weight, packaging = 0, first, extra = first, items = 5, unit = "kg" }) {
  const size = { kg: 0.01, lb: 0.01, oz: 0.1, g: 1 }[unit];
  if (!size) throw new RangeError("unit must be kg, lb, oz or g");
  if (!(weight > 0)) throw new RangeError("weight must be more than 0");
  if (!(packaging >= 0) || !(first >= 0) || !(extra >= 0)) throw new RangeError("packaging and prices cannot be negative");
  if (!Number.isInteger(items) || items < 1) throw new RangeError("items must be a whole number from 1");

  const steps = (value) => Math.round((value / size) * 1e6) / 1e6;   // weight counted in the smallest step
  const back = (count) => Math.round(count * size * 100) / 100;
  const rows = [];
  let from = 0;
  for (let n = 1; n <= items; n++) {
    const heaviest = Math.ceil(steps(n * (weight + packaging)));     // n items, packaging on each
    const next = Math.floor(steps((n + 1) * weight));                // n + 1 items, no packaging
    const room = next - heaviest - 1;                                // steps left between the two
    const to = room >= 0 ? heaviest + Math.floor(room / 2) : heaviest;
    rows.push({ items: n, min: back(from), max: back(to), price: Math.round((first + extra * (n - 1)) * 100) / 100 });
    if (room < 0) break;                                             // the next quantity would overlap
    from = to + 1;
  }
  return { rows, unit, complete: rows.length === items };
}
if (typeof module !== "undefined") module.exports = perItemShipping;
