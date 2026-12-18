import { useState } from "react";
import { PiGlobeHemisphereEast } from "react-icons/pi";

import Container from "../Container";
import Grid from "../Grid";
import Wordmark from "../../common/Wordmark";

import FooterGroup from "./FooterGroup";

import { footerGroups } from "../../../data/navigation";

const Footer = () => {
  const [activeGroup, setActiveGroup] = useState(null);

  const currentYear = new Date().getFullYear();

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

        {/* Copyright and region */}

        <div className="flex items-center justify-between border-t border-warm-grey py-5 md:py-6">
          <p className="type-utility text-graphite">
            © {currentYear} Oakly
          </p>

          <div className="flex items-center gap-2 text-graphite">
            <PiGlobeHemisphereEast
              size={18}
              aria-hidden="true"
            />

            <span className="type-utility">
              India / INR ₹
            </span>
          </div>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;