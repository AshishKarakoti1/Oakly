import { useState } from "react";

import Container from "../Container";
import Grid from "../Grid";
import Wordmark from "../../common/Wordmark";

import FooterGroup from "./FooterGroup";

import { footerGroups } from "../../../data/navigation";

const Footer = () => {
  const [activeGroup, setActiveGroup] = useState(null);

  const toggleGroup = (groupId) => {
    setActiveGroup((prev) =>
      prev === groupId ? null : groupId
    );
  };

  return (
    <footer className="border-t border-warm-grey bg-ivory text-ink">
      <Container>
        {/* Footer navigation */}

        <nav
          aria-label="Footer navigation"
          className="py-10 md:py-14 lg:py-16"
        >
          <Grid className="gap-y-0 md:gap-y-12">
            {footerGroups.map((group) => (
              <FooterGroup
                key={group.id}
                group={group}
                activeGroup={activeGroup}
                onToggle={toggleGroup}
              />
            ))}
          </Grid>
        </nav>

        {/* Brand wordmark */}

        <div className="border-warm-grey pb-8 md:border-t md:py-12 lg:py-16">
          <Wordmark className="block w-full text-ink" />
        </div>
      </Container>
    </footer>
  );
};

export default Footer;