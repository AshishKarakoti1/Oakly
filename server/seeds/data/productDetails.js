// Mock measurements in cm. For rugs depth is length and height is thickness.
const gallery = ["Front", "Angle", "Side", "Detail", "Lifestyle"].map((label) => ({
  id: label.toLowerCase(),
  label,
  src: null,
}));

const detailsById = {
  "prd-001": {
    details: "Deep seats leave space to curl up. The low back keeps the view open across a shared living and dining room.",
    dimensions: {
      width: 218,
      depth: 92,
      height: 78
    },
    specifications: [
      {
        label: "Seat height",
        value: "43 cm"
      }
    ],
    materialDetails: [
      "Hardwood frame",
      "cushioned upholstery"
    ],
    careInstructions: [
      "Gently remove loose dust with a soft brush. Blot stains without rubbing.",
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water.",
      "For velvet, brush gently in the direction of the pile."
    ],
    assembly: "Attach legs",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-002": {
    details: "A narrow timber surround frames the mattress. Open space beneath the platform makes it easy to reach under the bed for cleaning.",
    dimensions: {
      width: 165,
      depth: 212,
      height: 85
    },
    specifications: [
      {
        label: "Headboard",
        value: "Included"
      }
    ],
    materialDetails: [
      "Solid wood frame",
      "slatted timber base"
    ],
    careInstructions: [
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Assembly required",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-003": {
    details: "The curved back wraps around the seat without wide arms. Pair it with a small table in a bedroom corner.",
    dimensions: {
      width: 74,
      depth: 78,
      height: 76
    },
    specifications: [
      {
        label: "Seat height",
        value: "42 cm"
      }
    ],
    materialDetails: [
      "Woven upholstery over a timber frame"
    ],
    careInstructions: [
      "Gently remove loose dust with a soft brush. Blot stains without rubbing.",
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Fully assembled",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-004": {
    details: "Soft corners leave a comfortable path between sofa and table. The broad top fits a tray alongside a stack of books.",
    dimensions: {
      width: 110,
      depth: 60,
      height: 36
    },
    specifications: [
      {
        label: "Top thickness",
        value: "3 cm"
      }
    ],
    materialDetails: [
      "Wood veneer with solid timber edging"
    ],
    careInstructions: [
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Attach legs",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-005": {
    details: "A narrow profile makes room for two in a study or small living room. Lift out the back cushions to clean the seams.",
    dimensions: {
      width: 148,
      depth: 82,
      height: 79
    },
    specifications: [
      {
        label: "Seat height",
        value: "44 cm"
      }
    ],
    materialDetails: [
      "Upholstered hardwood frame"
    ],
    careInstructions: [
      "Gently remove loose dust with a soft brush. Blot stains without rubbing.",
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Attach legs",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-006": {
    details: "A continuous cushion keeps the centre free of seams. The raised base leaves floor space visible from the doorway.",
    dimensions: {
      width: 164,
      depth: 84,
      height: 80
    },
    specifications: [
      {
        label: "Seat height",
        value: "45 cm"
      }
    ],
    materialDetails: [
      "Woven fabric with oak legs"
    ],
    careInstructions: [
      "Gently remove loose dust with a soft brush. Blot stains without rubbing.",
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Attach legs",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-007": {
    details: "Individual cushions give each seat its own support. The sloping arms leave space to rest an elbow at either end.",
    dimensions: {
      width: 224,
      depth: 94,
      height: 82
    },
    specifications: [
      {
        label: "Seat height",
        value: "44 cm"
      }
    ],
    materialDetails: [
      "Fabric upholstery on hardwood"
    ],
    careInstructions: [
      "Gently remove loose dust with a soft brush. Blot stains without rubbing.",
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Attach legs",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-008": {
    details: "The longer section runs along the left as you face the sofa. Leave a clear path around its end when planning the room.",
    dimensions: {
      width: 248,
      depth: 158,
      height: 80
    },
    specifications: [
      {
        label: "Chaise",
        value: "Left when facing sofa"
      }
    ],
    materialDetails: [
      "Fabric upholstery",
      "timber frame"
    ],
    careInstructions: [
      "Gently remove loose dust with a soft brush. Blot stains without rubbing.",
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Join sections",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-009": {
    details: "The return creates a second seating direction for conversation. A continuous low back ties the two sections together.",
    dimensions: {
      width: 278,
      depth: 212,
      height: 79
    },
    specifications: [
      {
        label: "Sections",
        value: "2"
      }
    ],
    materialDetails: [
      "Upholstered timber sections"
    ],
    careInstructions: [
      "Gently remove loose dust with a soft brush. Blot stains without rubbing.",
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Join sections",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-010": {
    details: "The curved rail doubles as a handhold when pulling the chair out. Slim legs leave space between neighbouring seats.",
    dimensions: {
      width: 46,
      depth: 51,
      height: 79
    },
    specifications: [
      {
        label: "Seat height",
        value: "45 cm"
      }
    ],
    materialDetails: [
      "Shaped solid timber"
    ],
    careInstructions: [
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Fully assembled",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-011": {
    details: "A padded seat softens longer meals while the open back keeps a row of chairs visually light.",
    dimensions: {
      width: 48,
      depth: 54,
      height: 81
    },
    specifications: [
      {
        label: "Seat height",
        value: "46 cm"
      }
    ],
    materialDetails: [
      "Fabric seat",
      "timber back"
    ],
    careInstructions: [
      "Gently remove loose dust with a soft brush. Blot stains without rubbing.",
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Fully assembled",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-012": {
    details: "Adjust the seat to suit the desk and turn between work surfaces on a swivel base. Overall height is shown at full extension.",
    dimensions: {
      width: 64,
      depth: 64,
      height: 108
    },
    specifications: [
      {
        label: "Seat height",
        value: "44–54 cm"
      }
    ],
    materialDetails: [
      "Fabric seat",
      "steel base"
    ],
    careInstructions: [
      "Gently remove loose dust with a soft brush. Blot stains without rubbing.",
      "Wipe metal with a dry microfibre cloth. Avoid abrasive cleaners."
    ],
    assembly: "Assembly required",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-013": {
    details: "The outer frame traces the seat from the side. Place the chair at an angle to show the timber arms.",
    dimensions: {
      width: 70,
      depth: 76,
      height: 77
    },
    specifications: [
      {
        label: "Seat height",
        value: "42 cm"
      }
    ],
    materialDetails: [
      "Exposed wood",
      "woven upholstery"
    ],
    careInstructions: [
      "Gently remove loose dust with a soft brush. Blot stains without rubbing.",
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Fully assembled",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-014": {
    details: "A tall back supports the shoulders while the seat slopes gently towards the rear. Allow space beside an arm for a reading lamp.",
    dimensions: {
      width: 78,
      depth: 88,
      height: 98
    },
    specifications: [
      {
        label: "Seat height",
        value: "43 cm"
      }
    ],
    materialDetails: [
      "Padded fabric over a wood frame"
    ],
    careInstructions: [
      "Gently remove loose dust with a soft brush. Blot stains without rubbing.",
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Attach legs",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-015": {
    details: "Inset legs free up the corners for diners. The rounded edge makes it easier to move around the ends of the table.",
    dimensions: {
      width: 180,
      depth: 90,
      height: 75
    },
    specifications: [
      {
        label: "Top shape",
        value: "Rounded rectangle"
      }
    ],
    materialDetails: [
      "Timber top",
      "inset wooden legs"
    ],
    careInstructions: [
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Attach legs",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-016": {
    details: "The centre support leaves the perimeter clear for chairs. A round top keeps everyone facing the conversation.",
    dimensions: {
      width: 110,
      depth: 110,
      height: 75
    },
    specifications: [
      {
        label: "Top shape",
        value: "Round"
      }
    ],
    materialDetails: [
      "Wooden top",
      "pedestal"
    ],
    careInstructions: [
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Attach pedestal",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-017": {
    details: "A shallow lip catches rolling objects. The small circular footprint fits beside a lounge chair or at the end of a sofa.",
    dimensions: {
      width: 42,
      depth: 42,
      height: 48
    },
    specifications: [
      {
        label: "Top shape",
        value: "Round"
      }
    ],
    materialDetails: [
      "Powder-coated steel"
    ],
    careInstructions: [
      "Wipe metal with a dry microfibre cloth. Avoid abrasive cleaners."
    ],
    assembly: "Fully assembled",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-018": {
    details: "Slide stationery into the shallow drawer to clear the surface for writing. The open base leaves room to tuck in a chair.",
    dimensions: {
      width: 120,
      depth: 60,
      height: 75
    },
    specifications: [
      {
        label: "Drawers",
        value: "1"
      }
    ],
    materialDetails: [
      "Timber top",
      "coated steel legs"
    ],
    careInstructions: [
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water.",
      "Wipe metal with a dry microfibre cloth. Avoid abrasive cleaners."
    ],
    assembly: "Attach legs",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-019": {
    details: "Route charging leads through the back edge and keep everyday tools in the paired drawers. The wide surface suits a monitor and notebook.",
    dimensions: {
      width: 140,
      depth: 68,
      height: 75
    },
    specifications: [
      {
        label: "Drawers",
        value: "2"
      }
    ],
    materialDetails: [
      "Veneered wood",
      "timber legs"
    ],
    careInstructions: [
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Assembly required",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-020": {
    details: "A softly padded headboard gives support when sitting up in bed. Rounded edges soften the profile against the wall.",
    dimensions: {
      width: 168,
      depth: 218,
      height: 108
    },
    specifications: [
      {
        label: "Headboard",
        value: "Padded"
      }
    ],
    materialDetails: [
      "Fabric upholstery",
      "timber slats"
    ],
    careInstructions: [
      "Gently remove loose dust with a soft brush. Blot stains without rubbing.",
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Assembly required",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-021": {
    details: "Lift the mattress platform to reach the full storage compartment. The design keeps side aisles clear of pull-out drawers.",
    dimensions: {
      width: 164,
      depth: 211,
      height: 96
    },
    specifications: [
      {
        label: "Storage",
        value: "Lift-up platform"
      }
    ],
    materialDetails: [
      "Wooden panels with steel lift hardware"
    ],
    careInstructions: [
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water.",
      "Wipe metal with a dry microfibre cloth. Avoid abrasive cleaners."
    ],
    assembly: "Professional assembly",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-022": {
    details: "The low platform leaves the wall above the bed open. Recessed feet set the supporting structure back from the edge.",
    dimensions: {
      width: 193,
      depth: 211,
      height: 32
    },
    specifications: [
      {
        label: "Headboard",
        value: "None"
      }
    ],
    materialDetails: [
      "Timber rails",
      "recessed wood legs"
    ],
    careInstructions: [
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Assembly required",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-023": {
    details: "Display small objects higher up and reserve the deep lower shelves for large books. The open sides let light reach each tier.",
    dimensions: {
      width: 80,
      depth: 40,
      height: 182
    },
    specifications: [
      {
        label: "Shelves",
        value: "5"
      }
    ],
    materialDetails: [
      "Wooden shelves",
      "steel uprights"
    ],
    careInstructions: [
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water.",
      "Wipe metal with a dry microfibre cloth. Avoid abrasive cleaners."
    ],
    assembly: "Assemble and anchor to wall",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-024": {
    details: "Square openings frame books and objects in small groups. Alternate full compartments with open display space.",
    dimensions: {
      width: 114,
      depth: 36,
      height: 114
    },
    specifications: [
      {
        label: "Compartments",
        value: "9"
      }
    ],
    materialDetails: [
      "Wood veneer over engineered timber"
    ],
    careInstructions: [
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Assemble and anchor to wall",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-025": {
    details: "Sliding doors keep the walkway clear beside a dining table. Move the shelves to fit serving pieces of different heights.",
    dimensions: {
      width: 158,
      depth: 44,
      height: 78
    },
    specifications: [
      {
        label: "Doors",
        value: "2 sliding"
      }
    ],
    materialDetails: [
      "Slatted timber doors",
      "wood shelves"
    ],
    careInstructions: [
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Attach legs and anchor to wall",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-026": {
    details: "Vertical glass ridges blur the outlines of stored objects while allowing their colours to show through.",
    dimensions: {
      width: 84,
      depth: 40,
      height: 174
    },
    specifications: [
      {
        label: "Doors",
        value: "2 hinged"
      }
    ],
    materialDetails: [
      "Fluted glass",
      "timber frame"
    ],
    careInstructions: [
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water.",
      "Apply glass cleaner to a soft cloth away from the frame."
    ],
    assembly: "Professional assembly and wall anchoring",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-027": {
    details: "Keep a book within reach on the open shelf and smaller items in the drawer. The top has room for a bedside lamp.",
    dimensions: {
      width: 46,
      depth: 39,
      height: 54
    },
    specifications: [
      {
        label: "Drawers",
        value: "1"
      }
    ],
    materialDetails: [
      "Wood veneer",
      "solid timber legs"
    ],
    careInstructions: [
      "Dust with a soft cloth and wipe up spills promptly. Avoid standing water."
    ],
    assembly: "Attach legs",
    delivery: {
      minDays: 7,
      maxDays: 14
    }
  },
  "prd-028": {
    details: "A glass globe spreads light around a seating area. The weighted foot sits close to the edge of a sofa or chair.",
    dimensions: {
      width: 32,
      depth: 32,
      height: 154
    },
    specifications: [
      {
        label: "Bulb fitting",
        value: "E27"
      }
    ],
    materialDetails: [
      "Opal glass",
      "coated metal"
    ],
    careInstructions: [
      "Switch off power and let the lamp cool before cleaning.",
      "Wipe metal with a dry microfibre cloth. Avoid abrasive cleaners.",
      "Apply glass cleaner to a soft cloth away from the frame."
    ],
    assembly: "Assembly required",
    delivery: {
      minDays: 3,
      maxDays: 7
    }
  },
  "prd-029": {
    details: "Tilt the shade towards the work surface to keep the light over a page. The small base leaves desk space free.",
    dimensions: {
      width: 19,
      depth: 31,
      height: 43
    },
    specifications: [
      {
        label: "Bulb fitting",
        value: "E14"
      }
    ],
    materialDetails: [
      "Coated metal shade",
      "stem"
    ],
    careInstructions: [
      "Switch off power and let the lamp cool before cleaning.",
      "Wipe metal with a dry microfibre cloth. Avoid abrasive cleaners."
    ],
    assembly: "Fully assembled",
    delivery: {
      minDays: 3,
      maxDays: 7
    }
  },
  "prd-030": {
    details: "The broad ceramic base sits low beneath a linen shade. A softly textured surface catches daylight even when the lamp is off.",
    dimensions: {
      width: 34,
      depth: 34,
      height: 46
    },
    specifications: [
      {
        label: "Bulb fitting",
        value: "E27"
      }
    ],
    materialDetails: [
      "Ceramic base",
      "linen shade"
    ],
    careInstructions: [
      "Switch off power and let the lamp cool before cleaning.",
      "Wipe with a soft cloth. Avoid sudden temperature changes.",
      "Gently remove loose dust with a soft brush. Blot stains without rubbing."
    ],
    assembly: "Fit shade",
    delivery: {
      minDays: 3,
      maxDays: 7
    }
  },
  "prd-031": {
    details: "The flared shade casts a pool of light below. Listed dimensions describe the shade and exclude the suspension cord.",
    dimensions: {
      width: 42,
      depth: 42,
      height: 28
    },
    specifications: [
      {
        label: "Bulb fitting",
        value: "E27"
      }
    ],
    materialDetails: [
      "Coated metal shade"
    ],
    careInstructions: [
      "Switch off power and let the lamp cool before cleaning.",
      "Wipe metal with a dry microfibre cloth. Avoid abrasive cleaners."
    ],
    assembly: "Professional installation",
    delivery: {
      minDays: 3,
      maxDays: 7
    }
  },
  "prd-032": {
    details: "A quiet border defines the edge of a seating area. The flat weave sits close to the floor under furniture.",
    dimensions: {
      width: 160,
      depth: 230,
      height: 0.8
    },
    specifications: [
      {
        label: "Weave",
        value: "Flatwoven"
      }
    ],
    materialDetails: [
      "Wool pile-free weave"
    ],
    careInstructions: [
      "Vacuum on low suction without a rotating brush. Use a wool specialist for deep cleaning."
    ],
    assembly: "Unroll and lay flat",
    delivery: {
      minDays: 5,
      maxDays: 10
    }
  },
  "prd-033": {
    details: "Fine stripes run the length of the runner. The narrow proportions fit along a bed or between a desk and a wall.",
    dimensions: {
      width: 70,
      depth: 200,
      height: 0.5
    },
    specifications: [
      {
        label: "Weave",
        value: "Striped flatweave"
      }
    ],
    materialDetails: [
      "Woven cotton"
    ],
    careInstructions: [
      "Spot clean with a damp cloth and dry in the shade."
    ],
    assembly: "Unroll and lay flat",
    delivery: {
      minDays: 5,
      maxDays: 10
    }
  },
  "prd-034": {
    details: "A fine rim follows the edge of the glass. Hang above a console to reflect light into a narrow entrance.",
    dimensions: {
      width: 75,
      depth: 3,
      height: 75
    },
    specifications: [
      {
        label: "Shape",
        value: "Round"
      }
    ],
    materialDetails: [
      "Mirror glass",
      "metal rim"
    ],
    careInstructions: [
      "Apply glass cleaner to a soft cloth away from the frame.",
      "Wipe metal with a dry microfibre cloth. Avoid abrasive cleaners."
    ],
    assembly: "Wall mounting required",
    delivery: {
      minDays: 3,
      maxDays: 7
    }
  },
  "prd-035": {
    details: "A tucked seam creates a small ridge along the edge. Unzip the cover to remove the insert for cleaning.",
    dimensions: {
      width: 45,
      depth: 14,
      height: 45
    },
    specifications: [
      {
        label: "Closure",
        value: "Concealed zip"
      }
    ],
    materialDetails: [
      "Cotton cover",
      "soft insert"
    ],
    careInstructions: [
      "Spot clean with a damp cloth and dry in the shade."
    ],
    assembly: "Ready to use",
    delivery: {
      minDays: 3,
      maxDays: 7
    }
  },
  "prd-036": {
    details: "The narrow neck gathers a few stems together. Vertical grooves alternate between light and shadow around the body.",
    dimensions: {
      width: 16,
      depth: 16,
      height: 29
    },
    specifications: [
      {
        label: "Opening",
        value: "6 cm"
      }
    ],
    materialDetails: [
      "Glazed ceramic"
    ],
    careInstructions: [
      "Wipe with a soft cloth. Avoid sudden temperature changes."
    ],
    assembly: "Ready to use",
    delivery: {
      minDays: 3,
      maxDays: 7
    }
  }
};

// Shared view definitions keep placeholders consistent across products.
export const productDetails = Object.fromEntries(
  Object.entries(detailsById).map(([id, details]) => [id, { ...details, gallery }])
);
