import test from "node:test";
import assert from "node:assert/strict";
import { buildCatalogue } from "../seeds/catalogue.js";
import Product from "../src/models/Product.js";
import cloudinary from "../src/config/cloudinary.js";
import { savePhoto, removeImage } from "../src/services/adminProducts.js";
import { savePhoto as schema } from "../src/validators/adminProducts.js";
import { withCardPhotos } from "../src/services/cardPhotos.js";

test("photo metadata requires only a version", () => {
  const request = { params: { id: "oak" }, body: { version: "0" } };
  assert.equal(schema.parse(request).body.version, 0);
  request.body.extra = "unexpected";
  assert.equal(schema.safeParse(request).success, false);
});

test("replace and detach without changing legacy assets or variant stock", async t => {
  const { items: [doc] } = await buildCatalogue();
  doc.__v = 0;
  doc.gallery[0].src = "legacy.jpg";
  const original = doc.toObject().variants;
  t.mock.method(Product, "findOne", () => ({ session: () => doc }));
  t.mock.method(Product.db, "transaction", fn => fn(null));
  t.mock.method(doc, "save", async () => { await doc.validate(); doc.__v++; });
  const upload = t.mock.method(cloudinary.uploader, "upload", async () => ({
    secure_url: "https://res.cloudinary.com/test/image/upload/room.jpg",
    public_id: "oakly/products/room",
  }));
  const destroy = t.mock.method(cloudinary.uploader, "destroy", async () => ({ result: "ok" }));
  const file = { buffer: Buffer.from("mock"), mimetype: "image/jpeg" };
  const saved = await savePhoto(doc.id, file, { version: 0 });
  const card = withCardPhotos(doc.toObject());
  assert.deepEqual(Object.keys(saved.image).sort(), ["alt", "publicId", "url"]);
  assert.equal(card.image.publicId, undefined);
  assert.ok(card.variants.every(v => v.image === saved.image.url));
  await assert.rejects(savePhoto(doc.id, file, { version: 0 }), { code: "STALE_PRODUCT" });
  assert.equal(upload.mock.callCount(), 1);
  await removeImage(doc.id, saved.version);
  assert.equal(withCardPhotos(doc.toObject()).image, null);
  assert.equal(doc.gallery[0].src, "legacy.jpg");
  assert.deepEqual(doc.toObject().variants, original);
  assert.equal(destroy.mock.callCount(), 0);
});
