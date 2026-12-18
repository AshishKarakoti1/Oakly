import { Link } from "react-router-dom";
import { PiArrowUpRight } from "react-icons/pi";

import StoreImage from "./StoreImage";

const RoomCard = ({ room }) => {
  return (
    <Link
      to={room.path}
      className="group block"
    >
      {/* Room Photography */}

      <div className="overflow-hidden bg-warm-grey">
        <StoreImage
          src={room.homeImage}
          alt={room.alt}
          label={`${room.title} — Lifestyle Image`}
          variant="grey"
          className="aspect-4/3 w-full transition-transform duration-300 group-hover:scale-[1.025] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>

      {/* Room Information */}

      <div className="mt-4 flex items-center justify-between gap-4 md:mt-5">
        <h3 className="type-h3">
          {room.title}
        </h3>

        <PiArrowUpRight
          aria-hidden="true"
          className="size-6 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 motion-reduce:transition-none"
        />
      </div>
    </Link>
  );
};

export default RoomCard;