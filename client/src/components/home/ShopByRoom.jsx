import Section from "../layout/Section";
import Grid from "../layout/Grid";
import SectionHeader from "../common/SectionHeader";
import RoomCard from "../common/RoomCard";

import { collections } from "../../data/navigation";

const ShopByRoom = () => {
  return (
    <Section aria-labelledby="rooms-title">
      <SectionHeader
        id="rooms-title"
        title="Shop by Room"
        link="/collections"
      />

      <Grid className="gap-y-8 md:gap-y-10 lg:gap-y-12">
        {collections.map((room) => (
          <div
            key={room.id}
            className="col-span-4 min-w-0 lg:col-span-6"
          >
            <RoomCard room={room} />
          </div>
        ))}
      </Grid>
    </Section>
  );
};

export default ShopByRoom;