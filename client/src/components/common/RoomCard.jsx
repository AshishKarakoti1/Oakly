import StoreImage from "./StoreImage";

const RoomCard = ({ room }) => {
  return (
    <div>
      {/* Room Photography */}

      <div className="overflow-hidden bg-warm-grey">
        <StoreImage
          src={room.homeImage || room.image}
          alt={room.alt}
          label={`${room.title} — Lifestyle Image`}
          variant="grey"
          className="aspect-4/3 w-full"
        />
      </div>

      {/* Room Information */}

      <div className="mt-4 flex items-center justify-between gap-4 md:mt-5">
        <h3 className="type-h3">{room.title}</h3>
      </div>
    </div>
  );
};

export default RoomCard;
