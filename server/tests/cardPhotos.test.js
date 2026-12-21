import test from "node:test";
import assert from "node:assert/strict";
import { withCardPhotos } from "../src/services/cardPhotos.js";

test("Storefront uses the first populated view without changing stored variants", () => {
  const product = {
    gallery: [{ src: null }, { src: "angle.jpg" }, { src: "detail.jpg" }],
    variants: [{ image: null }, { image: "finish.jpg" }],
  };
  const card = withCardPhotos(product);
  assert.equal(card.variants[0].image, "angle.jpg");
  assert.equal(card.variants[1].image, "angle.jpg");
  assert.equal(product.variants[0].image, null);
  assert.equal(card.gallery, undefined);
  product.gallery = [];
  assert.equal(withCardPhotos(product).variants[0].image, "finish.jpg");
});
