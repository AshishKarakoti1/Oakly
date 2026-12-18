import { useLayoutEffect, useRef } from "react";
import { PiX } from "react-icons/pi";
import StoreImage from "../common/StoreImage";

export default function GalleryDialog({
  view, description, swipeHandlers, controls, onClose, trigger,
}) {
  const dialog = useRef(null);

  useLayoutEffect(() => {
    const node = dialog.current;
    const opener = trigger.current;
    const previousOverflow = document.body.style.overflow;
    node.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      node.close();
      document.body.style.overflow = previousOverflow;
      opener?.focus({ preventScroll: true });
    };
  }, [trigger]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="gallery-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overscroll-contain border-0 bg-ivory p-0 text-ink"
    >
      <div className="flex h-full min-h-56 flex-col px-page py-2 md:py-4">
        <div className="flex items-center justify-between gap-4 pb-2">
          <h2 id="gallery-title" className="type-utility">
            <span className="sr-only">Fullscreen gallery for </span>
            {description}
          </h2>
          <button
            type="button"
            aria-label="Close fullscreen gallery"
            onClick={onClose}
            className="grid size-11 shrink-0 place-items-center hover:bg-limestone focus-visible:-outline-offset-2"
          >
            <PiX size={24} aria-hidden="true" />
          </button>
        </div>

        <div
          {...swipeHandlers}
          className="min-h-0 flex-1 touch-pan-y touch-pinch-zoom bg-limestone [&_img]:object-contain"
        >
          <StoreImage
            src={view.src}
            alt={description + " — " + view.label + " view"}
            label={view.label + " view"}
            priority
            className="h-full w-full text-center [&>span]:opacity-100"
          />
        </div>
        {controls}
      </div>
    </dialog>
  );
}
