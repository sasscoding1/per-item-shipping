# Per item shipping for Shopify

A customer buys two camping mats. Each one costs you $40 to send, but checkout charges $40 for the whole order.

**Try it:** https://codepen.io/shoron-wordpress-shopify-developer/pen/pvwzVXv

That happens because a flat rate in Shopify [applies one time per order](https://help.shopify.com/en/manual/fulfillment/setup/shipping-rates/setting-up-shipping-rates). Weight ranges can charge for each item without an app. This small script works out the ranges.

For a 5 kg item, a 0.3 kg default package and $40 each:

| Items | Minimum | Maximum | Price |
|---|---|---|---|
| 1 | 0 kg | 7.64 kg | $40 |
| 2 | 7.65 kg | 12.79 kg | $80 |
| 3 | 12.80 kg | 17.94 kg | $120 |
| 4 | 17.95 kg | 23.09 kg | $160 |

## Set it up in Shopify

1. Open **Settings > Shipping and delivery** and create a custom shipping profile with only this product in it.
2. Check that every variant has its weight filled in.
3. Add a shipping option, choose **Package weight** as the rate type, and add one range per row.
4. Test carts with 1, 2 and 3 items.

An order above the last maximum may get no rate at checkout. Leave the last maximum empty if bigger orders should pay the last price.

## Use the script

```js
const perItemShipping = require("./per-item-shipping.js");

perItemShipping({ weight: 5, packaging: 0.3, first: 40, items: 4 });
// { rows: [{ items: 1, min: 0, max: 7.64, price: 40 }, ...], unit: "kg", complete: true }

perItemShipping({ weight: 350, packaging: 20, first: 12, extra: 5, items: 3, unit: "g" });
// 12 for the first item, 5 for each extra one
```

Units: `kg`, `lb`, `oz`, `g`. In a browser, load the file with a `<script>` tag and call the same function.

## Why not set the limit at exactly 5 kg?

Shopify adds your default package weight. With a limit at 5 kg, one mat plus its packaging lands in the price for two. The script allows for three cases: no packaging added, packaging added once, and packaging added for every item. A row is only given when all three fall inside it.

If the packaging is heavy compared with the item, the quantities start to overlap. The script then stops early and sets `complete` to `false`.

## Limits

- Every item in the profile needs the same weight. Give each different weight its own profile. Rates from two profiles are added together at checkout.
- Built from Shopify's help docs and not tried in a live store yet, so test your own carts.
- Shopify is moving shipping profiles to [shipping options by market](https://help.shopify.com/en/manual/fulfillment/setup/shipping-options/whats-changing-with-shipping). The steps above are for shipping profiles.

## Tests

`node test.js` checks that each quantity finds its own price in kg, lb, oz and g, whichever way the packaging is counted.

Made by [Sheikh Abu Sufian Shoron](https://github.com/sasscoding1), WordPress and Shopify developer at [Thecodude](https://thecodude.com/). Built with help from an AI coding assistant.
