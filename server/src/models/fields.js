export const embedded = { _id: false, id: false, strict: "throw" };
export const documentOptions = { id: false, timestamps: true, strict: "throw" };

export const text = { type: String, required: true, trim: true };
export const slug = { ...text, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ };
export const integer = {
  type: Number,
  required: true,
  min: 0,
  validate: { validator: Number.isSafeInteger, message: "Expected a safe integer." },
};

export function list(item, key) {
  return {
    type: [item],
    required: true,
    validate: {
      validator(values) {
        if (!values?.length || values.some((value) => value == null)) return false;
        const keys = key ? values.map((value) => value[key]) : values;
        return new Set(keys).size === keys.length;
      },
      message: "Expected a non-empty list with unique entries.",
    },
  };
}
