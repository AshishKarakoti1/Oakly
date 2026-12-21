import { useRef, useState } from "react";
import { PiMagnifyingGlassPlus } from "react-icons/pi";
import PhotoDialog from "./PhotoDialog";
import StoreImage from "../common/StoreImage";

export default function ProductPhoto({ image, name }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const alt = image?.alt || name;
  const photo = (
    <StoreImage src={image?.url} alt={alt} label={name} priority
      className="aspect-square max-h-[60svh] w-full bg-limestone md:aspect-3/2 lg:aspect-4/3 lg:max-h-[min(76svh,49rem)]" />
  );
  if (!image?.url) return <div>{photo}</div>;

  return (
    <div className="min-w-0">
      <button ref={trigger} type="button" aria-label={"Enlarge photo of " + name}
        aria-haspopup="dialog" onClick={() => setOpen(true)}
        className="relative block w-full cursor-zoom-in">
        {photo}
        <span className="absolute bottom-4 right-4 grid size-11 place-items-center bg-ivory">
          <PiMagnifyingGlassPlus size={22} aria-hidden="true" />
        </span>
      </button>
      {open && <PhotoDialog src={image.url} description={alt}
        trigger={trigger} onClose={() => setOpen(false)} />}
    </div>
  );
}
