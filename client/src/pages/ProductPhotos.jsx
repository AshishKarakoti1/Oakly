import { useEffect, useRef, useState } from "react";
import { uploadPhotos, removePhoto } from "../services/api/adminProducts";

const action = "min-h-11 underline underline-offset-4 disabled:opacity-50";
const button = "min-h-12 bg-ink px-5 text-ivory disabled:opacity-50";

export default function ProductPhotos({ product, onSaved, setBusy, setPreviewing }) {
  const [pending, setPending] = useState([]);
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState(null);
  const [blocked, setBlocked] = useState(false);
  const dialog = useRef(null);
  const empty = product.gallery.filter(view => !view.src && !view.publicId);

  // Release temporary browser previews when the selection changes.
  useEffect(() => () => {
    pending.forEach(photo => URL.revokeObjectURL(photo.url));
  }, [pending]);

  function select(event) {
    const files = Array.from(event.target.files);
    event.target.value = "";
    if (!files.length) return;
    if (files.length > empty.length) {
      return setMessage("Choose at most " + empty.length + " photos.");
    }
    if (files.some(file => !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      || !file.size || file.size > 5 * 1024 * 1024)) {
      return setMessage("Choose JPEG, PNG or WebP files up to 5 MB each.");
    }
    setMessage("");
    setPreviewing(true);
    setPending(files.map(file => ({ file, url: URL.createObjectURL(file) })));
  }

  async function save(view) {
    setBusy(true);
    setMessage(view ? "Removing photo..." : "Uploading photos...");
    try {
      const updated = view
        ? await removePhoto(product.id, view.id, product.version)
        : await uploadPhotos(product.id, pending.map(photo => photo.file));
      if (updated.id !== product.id || updated.version !== product.version + 1) {
        setBlocked(true);
        setPending([]);
        setPreviewing(false);
        setMessage("Product changed. Check the gallery after reloading. Copy any unsaved edits first.");
        return;
      }
      onSaved(updated);
      setPending([]); setPreviewing(false);
      setMessage(updated.cleanupPending ? "Removed from Oakly. Cloudinary cleanup is pending."
        : view ? "Photo removed." : "Photos uploaded.");
    } catch (error) {
      if (!error.status || error.status >= 500 || error.status === 409) {
        setBlocked(true);
        setPending([]);
        setPreviewing(false);
        setMessage("Could not confirm the change. Copy any edits and reload before retrying.");
      } else setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return <div className="text-sm">
    <p>Photos save separately. Uploads fill empty views from left to right.</p>
    <div className="my-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {product.gallery.map(view => {
        const preview = pending[empty.indexOf(view)];
        const src = preview?.url || view.src;
        return <figure key={view.id}>
          <div className="grid aspect-[4/5] place-items-center overflow-hidden border border-warm-grey">
            {src ? <img className="size-full object-contain" src={src}
              alt={product.name + " - " + view.label} /> : <span className="text-graphite">Empty</span>}
          </div>
          <figcaption className="mt-2">{view.label}{preview && " (preview)"}</figcaption>
          {view.publicId && <button type="button" className={action}
            disabled={blocked || pending.length > 0} aria-label={"Remove " + view.label + " photo"}
            onClick={() => { setTarget(view); dialog.current.showModal(); }}>Remove</button>}
        </figure>;
      })}
    </div>
    {!blocked && empty.length > 0 && <div className="flex flex-wrap items-center gap-4">
      {pending.length ? <>
        <button type="button" className={button} onClick={() => save(null)}>Upload ({pending.length})</button>
        <button type="button" className={action} onClick={() => { setPending([]); setPreviewing(false); setMessage(""); }}>Clear selection</button>
      </> : <label className="min-w-0">JPEG, PNG or WebP, up to 5 MB each
        <input type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="Choose product photos"
          className="mt-2 block w-full file:mr-3 file:min-h-12 file:bg-ink file:px-5 file:text-ivory" onChange={select}/>
      </label>}
    </div>}
    <p role="status" className="mt-3">{message}</p>
    <dialog ref={dialog} aria-labelledby="remove-photo-title"
      className="m-auto w-[min(26rem,90vw)] bg-ivory p-6 text-ink backdrop:bg-black/40">
      <h3 id="remove-photo-title" className="type-h3">Remove {target?.label} photo?</h3>
      <p className="my-4">This permanently removes the photo from {product.name}.</p>
      <div className="flex justify-between gap-3">
        <button type="button" className={action} onClick={() => dialog.current.close()}>Cancel</button>
        <button type="button" className={button} onClick={() => { dialog.current.close(); save(target); }}>Remove photo</button>
      </div>
    </dialog>
  </div>;
}


