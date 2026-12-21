import { useLayoutEffect, useRef } from "react";
import { PiX } from "react-icons/pi";
import StoreImage from "../common/StoreImage";

export default function PhotoDialog({
  src, description, onClose, trigger,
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
      aria-labelledby="photo-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overscroll-contain border-0 bg-ivory p-0 text-ink"
    >
      <div className="flex h-full min-h-56 flex-col px-page py-2 md:py-4">
        <div className="flex items-center justify-between gap-4 pb-2">
          <h2 id="photo-title" className="type-utility">
            <span className="sr-only">Fullscreen photo for </span>
            {description}
          </h2>
          <button
            type="button"
            aria-label="Close fullscreen photo"
            onClick={onClose}
            className="grid size-11 shrink-0 place-items-center hover:bg-limestone focus-visible:-outline-offset-2"
          >
            <PiX size={24} aria-hidden="true" />
          </button>
        </div>

        <div
          className="min-h-0 flex-1 touch-pan-y touch-pinch-zoom bg-limestone [&_img]:object-contain"
        >
          <StoreImage
            src={src}
            alt={description} label={description}
            priority
            className="h-full w-full text-center [&>span]:opacity-100"
          />
        </div>

      </div>
    </dialog>
  );
}
