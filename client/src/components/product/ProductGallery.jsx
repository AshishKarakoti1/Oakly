import { useRef, useState } from "react";
import { PiArrowLeft, PiArrowRight, PiArrowsOutSimple } from "react-icons/pi";
import StoreImage from "../common/StoreImage";

import GalleryDialog from "./GalleryDialog";

const number = (value) => String(value).padStart(2, "0");

export default function ProductGallery({ views, description }) {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const trigger = useRef(null);
  const swiped = useRef(false);
  const start = useRef(null);
  const view = views[index] ?? views[0];

  function move(step) {
    setIndex((current) => (current + step + views.length) % views.length);
  }

  function handleKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    move(event.key === "ArrowRight" ? 1 : -1);
  }

  function beginSwipe(event) {
    swiped.current = event.touches.length > 1;
    start.current = event.touches.length === 1 ? event.touches[0] : null;
  }

  function endSwipe(event) {
    const origin = start.current;
    start.current = null;
    if (!origin || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - origin.clientX;
    const dy = event.changedTouches[0].clientY - origin.clientY;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      swiped.current = true;
      move(dx < 0 ? 1 : -1);
    }
  }

  if (!view) return null;

  const swipeHandlers = {
    onTouchStart: beginSwipe,
    onTouchEnd: endSwipe,
    onTouchCancel: () => { start.current = null; },
  };

  const controls = (
    <div className="flex items-center justify-between gap-3 py-1">
      <p role="status" aria-atomic="true" className="type-utility">
        <span className="sr-only">{description}, </span>
        {number(index + 1)} / {number(views.length)} &nbsp; {view.label}
      </p>
      {views.length > 1 && (
        <div className="flex">
          {[-1, 1].map((step) => {
            const Icon = step < 0 ? PiArrowLeft : PiArrowRight;
            return (
              <button
                key={step}
                type="button"
                aria-label={step < 0 ? "Previous image" : "Next image"}
                className="grid size-11 place-items-center hover:bg-limestone"
                onClick={() => move(step)}
              >
                <Icon size={22} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <section
      aria-label="Product gallery"
      aria-roledescription="carousel"
      onKeyDown={handleKey}
      className="min-w-0 self-start lg:sticky lg:top-22"
    >
      <div
        className="relative [&_img]:object-contain -mx-page aspect-4/3 touch-pan-y touch-pinch-zoom overflow-hidden bg-limestone md:mx-0 lg:max-h-[calc(100svh-15rem)] lg:min-h-64 lg:w-full"
        {...swipeHandlers}
      >
        <StoreImage
          src={view.src}
          alt={description + " — " + view.label + " view"}
          label={description + " / " + view.label}
          priority
          className="h-full w-full px-0 text-center [&>span]:max-w-[75%] [&>span]:opacity-100"
        />
        <button
          ref={trigger}
          type="button"
          aria-label={"Open fullscreen gallery, " + view.label + " view"}
          aria-haspopup="dialog"
          className="group absolute inset-0 flex cursor-zoom-in items-start justify-end p-2 focus-visible:-outline-offset-2 md:p-4"
          onPointerDown={() => { swiped.current = false; }}
          onClick={(event) => {
            if (event.detail && swiped.current) return;
            setExpanded(true);
          }}
        >
          <span className="grid size-11 place-items-center bg-ivory/80 group-hover:bg-ivory">
            <PiArrowsOutSimple size={22} aria-hidden="true" />
          </span>
        </button>
      </div>

      {controls}

      {views.length > 1 && (
        <div className="hidden gap-3 md:flex">
          {views.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-label={"Show " + item.label + " view"}
              aria-pressed={index === i}
              className="aspect-4/3 w-24 border border-transparent p-0.5 hover:border-graphite aria-pressed:border-ink"
              onClick={() => setIndex(i)}
            >
              <StoreImage
                src={item.src}
                label={item.label}
                className="h-full w-full [&>span]:text-[10px] [&>span]:opacity-100"
              />
            </button>
          ))}
        </div>
      )}
      {expanded && (
        <GalleryDialog
          trigger={trigger}
          description={description}
          view={view}
          controls={controls}
          swipeHandlers={swipeHandlers}
          onClose={() => setExpanded(false)}
        />
      )}
    </section>
  );
}
