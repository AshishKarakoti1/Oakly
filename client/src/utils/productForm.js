export const slugPattern = "[a-z0-9]+(?:-[a-z0-9]+)*";
const slug = new RegExp("^" + slugPattern + "$");
export const blankVariant = () => ({ color: "#c6b49c", stock: 0 });
export function draftFor(product) {
  return product ? {
    ...product, materials: product.materials.join(", "), rooms: product.rooms.join(", "),
    materialDetails: product.materialDetails.join("\n"), careInstructions: product.careInstructions.join("\n"),
  } : {
    featuredOrder: 9999, variants: [blankVariant()], specifications: [{}],
    delivery: { minDays: 7, maxDays: 14 },
  };
}

function entries(value, separator, label) {
  const values = value.split(separator).map(s => s.trim()).filter(Boolean);
  if (!values.length || values.length > 50 || new Set(values).size !== values.length) {
    throw new Error(label + " needs 1 to 50 distinct entries.");
  }
  if (separator === "," && values.some(s => !slug.test(s) || s.length > 120)) {
    throw new Error(label + " must use lowercase words with hyphens, separated by commas.");
  }
  return values;
}

function dimensions(value) {
  const result = {};
  for (const key of ["width", "depth", "height"]) {
    if (!(Number(value?.[key]) > 0)) throw new Error("Complete all three dimensions.");
    result[key] = Number(value[key]);
  }
  return result;
}

export function productBody(draft, original) {
  const { minDays, maxDays } = draft.delivery;
  if (+minDays > +maxDays) throw new Error("Maximum delivery days must be at least the minimum.");
  const labels = draft.specifications.map(s => s.label.trim());
  if (new Set(labels).size !== labels.length) throw new Error("Specification labels must be unique.");
  const body = {
    dimensions: dimensions(draft.dimensions), delivery: { minDays:+minDays, maxDays:+maxDays },
    specifications: draft.specifications.map(({label,value}) => ({ label, value })),
    materials: entries(draft.materials, ",", "Materials"), rooms: entries(draft.rooms, ",", "Rooms"),
    materialDetails: entries(draft.materialDetails, "\n", "Material details"),
    careInstructions: entries(draft.careInstructions, "\n", "Care instructions"),
    featuredOrder: +draft.featuredOrder, isBestseller: !!draft.isBestseller,
  };
  for (const key of ["name","description","details","assembly","category","subcategory"]) {
    body[key] = draft[key].trim();
  }
  const ids = new Set();
  const existing = original?.variants.length ?? 0;
  const variants = draft.variants.map((v, index) => {
    if (ids.has(v.id)) throw new Error("Each variant needs a unique ID.");
    ids.add(v.id);
    const item = { id:v.id, name:v.name, color:v.color, colorFamily:v.colorFamily, price:+v.price };
    if (index < existing) {
      if (original.variants[index].id !== v.id) throw new Error("Existing variant IDs cannot change.");
    } else item.stock = +v.stock;
    if (v.capacity) item.capacity = +v.capacity;
    if (v.size?.trim()) item.size = v.size.trim();
    if (v.upholstery?.trim()) item.upholstery = v.upholstery.trim();
    if (v.dimensions && Object.values(v.dimensions).some(Boolean)) item.dimensions = dimensions(v.dimensions);
    return item;
  });
  if (!original) return { ...body, slug:draft.slug, variants };
  body.version = original.version;
  body.variants = variants.slice(0, existing);
  if (variants.length > existing) body.addVariants = variants.slice(existing);
  return body;
}
