import { useEffect, useState } from "react";
import { uploadPhoto, removePhoto } from "../services/api/adminProducts";

export default function ProductPhotos({ product, onSaved, setBusy, setPreviewing }) {
  const [pending, setPending] = useState(null);
  const [message, setMessage] = useState("");
  const [blocked, setBlocked] = useState(false);
  const url = pending?.url || product.image?.url;
  const action = "min-h-11 border border-ink px-4 disabled:opacity-50";

  useEffect(() => () => {
    if (pending) URL.revokeObjectURL(pending.url);
  }, [pending]);

  function clear() {
    setPending(null);
    setPreviewing(false);
  }

  function choose(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        !file.size || file.size > 5 * 1024 * 1024) {
      setMessage("Choose a JPEG, PNG or WebP up to 5 MB.");
      return;
    }
    setMessage("");
    setPreviewing(true);
    setPending({ file, url: URL.createObjectURL(file) });
  }

  async function save(remove) {
    if (remove && !window.confirm("Remove the photo from this product? The cloud file will be retained.")) return;
    setBusy(true);
    setMessage("Saving photo changes...");
    try {
      const saved = remove
        ? await removePhoto(product.id, product.version)
        : await uploadPhoto(product.id, pending.file, product.version);
      if (saved.id !== product.id || saved.version !== product.version + 1) {
        throw new Error("Unexpected version");
      }
      onSaved(saved);
      clear();
      setMessage(remove ? "Photo removed from product." : "Photo saved.");
    } catch (error) {
      if (!error.status || error.status >= 500 || error.status === 409) {
        clear();
        setBlocked(true);
        setMessage("Copy unsaved edits and reload to verify the current photo.");
      } else setMessage(error.details?.[0]?.message || error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <fieldset disabled={blocked} className="grid min-w-0 gap-5 text-sm sm:grid-cols-[10rem_1fr]">
      {url ? <img src={url} alt={pending ? "New photo preview" : product.name}
        className="aspect-4/5 w-full max-w-48 object-cover" />
        : <p className="grid aspect-4/5 max-w-48 place-items-center bg-limestone">No photo</p>}
      <div className="min-w-0 space-y-4">
        <p>One photo for all variants. Save it separately from product details.</p>
        <label className="block">Choose a photo (JPEG, PNG or WebP up to 5 MB)
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choose}
            className="mt-2 block w-full file:mr-3 file:border file:px-3 file:py-2" />
        </label>
        {pending ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-full break-all">Selected: {pending.file.name}</span>
            <button type="button" className={action} onClick={() => save(false)}>
              {product.image ? "Replace photo" : "Upload photo"}
            </button>
            <button type="button" className={action} onClick={() => { clear(); setMessage(""); }}>Cancel</button>
          </div>
        ) : product.image && (
          <button type="button" className={action} onClick={() => save(true)}>Remove photo</button>
        )}
        <p role="status">{message}</p>
      </div>
    </fieldset>
  );
}
