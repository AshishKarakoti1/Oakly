export const products = [
  // Forma Sofa
  {
    id: "prd-001",
    name: "Forma Sofa",
    slug: "forma-sofa",
    category: "sofas",
    subcategory: "three-seater-sofas",
    price: 54999,
    description: "A generously proportioned three-seater sofa with deep cushions, soft upholstery and a low-profile silhouette.",
    materials: [
      "fabric",
      "wood"
    ],
    rooms: [
      "living-room"
    ],
    isBestseller: true,
    createdAt: "2026-09-12T00:00:00.000Z",
    variants: [
      {
        id: "forma-sofa-oatmeal",
        name: "Oatmeal",
        color: "#D8CEBC",
        colorFamily: "beige",
        image: null,
        stock: 8
      },
      {
        id: "forma-sofa-olive",
        name: "Olive",
        color: "#777A58",
        colorFamily: "green",
        image: null,
        stock: 5
      },
      {
        id: "forma-sofa-rust",
        name: "Rust",
        color: "#A45135",
        colorFamily: "orange",
        image: null,
        stock: 3
      },
      {
        id: "forma-sofa-charcoal",
        name: "Charcoal",
        color: "#484744",
        colorFamily: "grey",
        image: null,
        stock: 6
      }
    ]
  },

  // Haven Bed
  {
    id: "prd-002",
    name: "Haven Bed",
    slug: "haven-bed",
    category: "beds",
    subcategory: "platform-beds",
    price: 38999,
    description: "A minimal platform bed with clean lines, a solid wood frame and a naturally warm finish.",
    materials: [
      "wood"
    ],
    rooms: [
      "bedroom"
    ],
    isBestseller: true,
    createdAt: "2026-08-24T00:00:00.000Z",
    variants: [
      {
        id: "haven-bed-natural-oak",
        name: "Natural Oak",
        color: "#C6A477",
        colorFamily: "brown",
        image: null,
        stock: 12
      },
      {
        id: "haven-bed-walnut",
        name: "Walnut",
        color: "#765039",
        colorFamily: "brown",
        image: null,
        stock: 7
      },
      {
        id: "haven-bed-black-oak",
        name: "Black Oak",
        color: "#302D2A",
        colorFamily: "black",
        image: null,
        stock: 4
      }
    ]
  },

  // Arc Lounge Chair
  {
    id: "prd-003",
    name: "Arc Lounge Chair",
    slug: "arc-lounge-chair",
    category: "chairs",
    subcategory: "lounge-chairs",
    price: 18499,
    description: "A curved lounge chair with a supportive upholstered seat and a compact footprint for relaxed corners.",
    materials: [
      "fabric",
      "wood"
    ],
    rooms: [
      "living-room",
      "bedroom",
      "home-office"
    ],
    isBestseller: true,
    createdAt: "2026-10-08T00:00:00.000Z",
    variants: [
      {
        id: "arc-lounge-chair-terracotta",
        name: "Terracotta",
        color: "#B35F40",
        colorFamily: "orange",
        image: null,
        stock: 9
      },
      {
        id: "arc-lounge-chair-sand",
        name: "Sand",
        color: "#D9C9AF",
        colorFamily: "beige",
        image: null,
        stock: 6
      },
      {
        id: "arc-lounge-chair-forest",
        name: "Forest",
        color: "#405648",
        colorFamily: "green",
        image: null,
        stock: 2
      }
    ]
  },

  // Linea Coffee Table
  {
    id: "prd-004",
    name: "Linea Coffee Table",
    slug: "linea-coffee-table",
    category: "tables",
    subcategory: "coffee-tables",
    price: 12999,
    description: "A low-profile coffee table with softly rounded edges and a generous surface for everyday essentials.",
    materials: [
      "wood"
    ],
    rooms: [
      "living-room"
    ],
    isBestseller: true,
    createdAt: "2026-07-16T00:00:00.000Z",
    variants: [
      {
        id: "linea-coffee-table-natural-oak",
        name: "Natural Oak",
        color: "#C6A477",
        colorFamily: "brown",
        image: null,
        stock: 15
      },
      {
        id: "linea-coffee-table-walnut",
        name: "Walnut",
        color: "#765039",
        colorFamily: "brown",
        image: null,
        stock: 10
      }
    ]
  },

  // Nook Loveseat
  {
    id: "prd-005",
    name: "Nook Loveseat",
    slug: "nook-loveseat",
    category: "sofas",
    subcategory: "two-seater-sofas",
    price: 32999,
    description: "Slim arms leave room for two on a compact frame with removable back cushions.",
    materials: [
      "fabric",
      "wood"
    ],
    rooms: [
      "living-room",
      "bedroom"
    ],
    isBestseller: true,
    createdAt: "2026-12-16T00:00:00.000Z",
    variants: [
      {
        id: "nook-loveseat-sand",
        name: "Sand",
        color: "#D9C9AF",
        colorFamily: "beige",
        image: null,
        stock: 1
      },
      {
        id: "nook-loveseat-forest",
        name: "Forest",
        color: "#405648",
        colorFamily: "green",
        image: null,
        stock: 0
      }
    ]
  },

  // Vale Apartment Sofa
  {
    id: "prd-006",
    name: "Vale Apartment Sofa",
    slug: "vale-apartment-sofa",
    category: "sofas",
    subcategory: "two-seater-sofas",
    price: 42999,
    description: "Raised oak legs and a single bench cushion keep the floor visible in smaller rooms.",
    materials: [
      "fabric",
      "wood"
    ],
    rooms: [
      "living-room"
    ],
    isBestseller: false,
    createdAt: "2026-11-09T00:00:00.000Z",
    variants: [
      {
        id: "vale-apartment-sofa-olive",
        name: "Olive",
        color: "#777A58",
        colorFamily: "green",
        image: null,
        stock: 8
      },
      {
        id: "vale-apartment-sofa-oatmeal",
        name: "Oatmeal",
        color: "#D8CEBC",
        colorFamily: "beige",
        image: null,
        stock: 13
      },
      {
        id: "vale-apartment-sofa-rust",
        name: "Rust",
        color: "#A45135",
        colorFamily: "orange",
        image: null,
        stock: 5
      }
    ]
  },

  // Reed Sofa
  {
    id: "prd-007",
    name: "Reed Sofa",
    slug: "reed-sofa",
    category: "sofas",
    subcategory: "three-seater-sofas",
    price: 61999,
    description: "Three loose seat cushions sit between gently sloped arms on a hardwood frame.",
    materials: [
      "fabric",
      "wood"
    ],
    rooms: [
      "living-room"
    ],
    isBestseller: false,
    createdAt: "2026-10-03T00:00:00.000Z",
    variants: [
      {
        id: "reed-sofa-charcoal",
        name: "Charcoal",
        color: "#484744",
        colorFamily: "grey",
        image: null,
        stock: 2
      },
      {
        id: "reed-sofa-sand",
        name: "Sand",
        color: "#D9C9AF",
        colorFamily: "beige",
        image: null,
        stock: 7
      }
    ]
  },

  // Cove Chaise Sofa
  {
    id: "prd-008",
    name: "Cove Chaise Sofa",
    slug: "cove-chaise-sofa",
    category: "sofas",
    subcategory: "sectionals",
    price: 84999,
    description: "A left-hand chaise extends the deep seat for stretching out with a book.",
    materials: [
      "fabric",
      "wood"
    ],
    rooms: [
      "living-room"
    ],
    isBestseller: false,
    createdAt: "2026-08-27T00:00:00.000Z",
    variants: [
      {
        id: "cove-chaise-sofa-oatmeal",
        name: "Oatmeal",
        color: "#D8CEBC",
        colorFamily: "beige",
        image: null,
        stock: 9
      },
      {
        id: "cove-chaise-sofa-olive",
        name: "Olive",
        color: "#777A58",
        colorFamily: "green",
        image: null,
        stock: 1
      },
      {
        id: "cove-chaise-sofa-charcoal",
        name: "Charcoal",
        color: "#484744",
        colorFamily: "grey",
        image: null,
        stock: 6
      }
    ]
  },

  // Dune Corner Sectional
  {
    id: "prd-009",
    name: "Dune Corner Sectional",
    slug: "dune-corner-sectional",
    category: "sofas",
    subcategory: "sectionals",
    price: 109999,
    description: "Two upholstered sections join at a wide corner seat with a low wraparound back.",
    materials: [
      "fabric",
      "wood"
    ],
    rooms: [
      "living-room"
    ],
    isBestseller: false,
    createdAt: "2026-07-21T00:00:00.000Z",
    variants: [
      {
        id: "dune-corner-sectional-sand",
        name: "Sand",
        color: "#D9C9AF",
        colorFamily: "beige",
        image: null,
        stock: 0
      },
      {
        id: "dune-corner-sectional-terracotta",
        name: "Terracotta",
        color: "#B35F40",
        colorFamily: "orange",
        image: null,
        stock: 0
      }
    ]
  },

  // Yara Dining Chair
  {
    id: "prd-010",
    name: "Yara Dining Chair",
    slug: "yara-dining-chair",
    category: "chairs",
    subcategory: "dining-chairs",
    price: 7999,
    description: "A curved timber rail supports the back while tapered legs tuck neatly under the table.",
    materials: [
      "wood"
    ],
    rooms: [
      "dining-room"
    ],
    isBestseller: true,
    createdAt: "2026-11-18T00:00:00.000Z",
    variants: [
      {
        id: "yara-dining-chair-natural-oak",
        name: "Natural Oak",
        color: "#C6A477",
        colorFamily: "brown",
        image: null,
        stock: 10
      },
      {
        id: "yara-dining-chair-walnut",
        name: "Walnut",
        color: "#765039",
        colorFamily: "brown",
        image: null,
        stock: 2
      },
      {
        id: "yara-dining-chair-black-oak",
        name: "Black Oak",
        color: "#302D2A",
        colorFamily: "black",
        image: null,
        stock: 7
      }
    ]
  },

  // Mira Dining Chair
  {
    id: "prd-011",
    name: "Mira Dining Chair",
    slug: "mira-dining-chair",
    category: "chairs",
    subcategory: "dining-chairs",
    price: 9499,
    description: "A padded seat and open wooden back give this dining chair a light profile.",
    materials: [
      "fabric",
      "wood"
    ],
    rooms: [
      "dining-room"
    ],
    isBestseller: false,
    createdAt: "2026-10-12T00:00:00.000Z",
    variants: [
      {
        id: "mira-dining-chair-forest",
        name: "Forest",
        color: "#405648",
        colorFamily: "green",
        image: null,
        stock: 4
      },
      {
        id: "mira-dining-chair-sand",
        name: "Sand",
        color: "#D9C9AF",
        colorFamily: "beige",
        image: null,
        stock: 9
      }
    ]
  },

  // Axis Office Chair
  {
    id: "prd-012",
    name: "Axis Office Chair",
    slug: "axis-office-chair",
    category: "chairs",
    subcategory: "office-chairs",
    price: 14999,
    description: "A height-adjustable swivel seat sits on a five-wheel metal base.",
    materials: [
      "fabric",
      "metal"
    ],
    rooms: [
      "home-office"
    ],
    isBestseller: false,
    createdAt: "2026-09-05T00:00:00.000Z",
    variants: [
      {
        id: "axis-office-chair-charcoal",
        name: "Charcoal",
        color: "#484744",
        colorFamily: "grey",
        image: null,
        stock: 11
      },
      {
        id: "axis-office-chair-olive",
        name: "Olive",
        color: "#777A58",
        colorFamily: "green",
        image: null,
        stock: 0
      }
    ]
  },

  // Loom Accent Chair
  {
    id: "prd-013",
    name: "Loom Accent Chair",
    slug: "loom-accent-chair",
    category: "chairs",
    subcategory: "accent-chairs",
    price: 16499,
    description: "An exposed timber frame surrounds a softly rounded upholstered seat.",
    materials: [
      "fabric",
      "wood"
    ],
    rooms: [
      "living-room",
      "bedroom"
    ],
    isBestseller: false,
    createdAt: "2026-07-30T00:00:00.000Z",
    variants: [
      {
        id: "loom-accent-chair-rust",
        name: "Rust",
        color: "#A45135",
        colorFamily: "orange",
        image: null,
        stock: 5
      },
      {
        id: "loom-accent-chair-oatmeal",
        name: "Oatmeal",
        color: "#D8CEBC",
        colorFamily: "beige",
        image: null,
        stock: 10
      }
    ]
  },

  // Sera Reading Chair
  {
    id: "prd-014",
    name: "Sera Reading Chair",
    slug: "sera-reading-chair",
    category: "chairs",
    subcategory: "lounge-chairs",
    price: 22999,
    description: "A high back and angled seat provide support for longer reading sessions.",
    materials: [
      "fabric",
      "wood"
    ],
    rooms: [
      "living-room",
      "home-office"
    ],
    isBestseller: false,
    createdAt: "2026-11-27T00:00:00.000Z",
    variants: [
      {
        id: "sera-reading-chair-olive",
        name: "Olive",
        color: "#777A58",
        colorFamily: "green",
        image: null,
        stock: 12
      },
      {
        id: "sera-reading-chair-charcoal",
        name: "Charcoal",
        color: "#484744",
        colorFamily: "grey",
        image: null,
        stock: 4
      },
      {
        id: "sera-reading-chair-sand",
        name: "Sand",
        color: "#D9C9AF",
        colorFamily: "beige",
        image: null,
        stock: 9
      }
    ]
  },

  // Gather Dining Table
  {
    id: "prd-015",
    name: "Gather Dining Table",
    slug: "gather-dining-table",
    category: "tables",
    subcategory: "dining-tables",
    price: 45999,
    description: "A six-seat dining table with rounded corners and inset legs for extra knee room.",
    materials: [
      "wood"
    ],
    rooms: [
      "dining-room"
    ],
    isBestseller: true,
    createdAt: "2026-10-21T00:00:00.000Z",
    variants: [
      {
        id: "gather-dining-table-walnut",
        name: "Walnut",
        color: "#765039",
        colorFamily: "brown",
        image: null,
        stock: 6
      },
      {
        id: "gather-dining-table-natural-oak",
        name: "Natural Oak",
        color: "#C6A477",
        colorFamily: "brown",
        image: null,
        stock: 11
      }
    ]
  },

  // Orbit Dining Table
  {
    id: "prd-016",
    name: "Orbit Dining Table",
    slug: "orbit-dining-table",
    category: "tables",
    subcategory: "dining-tables",
    price: 29999,
    description: "A round 110 cm top rests on a central pedestal with space for four chairs.",
    materials: [
      "wood"
    ],
    rooms: [
      "dining-room"
    ],
    isBestseller: false,
    createdAt: "2026-09-14T00:00:00.000Z",
    variants: [
      {
        id: "orbit-dining-table-natural-oak",
        name: "Natural Oak",
        color: "#C6A477",
        colorFamily: "brown",
        image: null,
        stock: 13
      },
      {
        id: "orbit-dining-table-black-oak",
        name: "Black Oak",
        color: "#302D2A",
        colorFamily: "black",
        image: null,
        stock: 5
      }
    ]
  },

  // Pico Side Table
  {
    id: "prd-017",
    name: "Pico Side Table",
    slug: "pico-side-table",
    category: "tables",
    subcategory: "side-tables",
    price: 6499,
    description: "A raised rim keeps small items on the circular powder-coated steel top.",
    materials: [
      "metal"
    ],
    rooms: [
      "living-room",
      "bedroom"
    ],
    isBestseller: false,
    createdAt: "2026-08-08T00:00:00.000Z",
    variants: [
      {
        id: "pico-side-table-ivory",
        name: "Ivory",
        color: "#F2EDE2",
        colorFamily: "white",
        image: null,
        stock: 7
      },
      {
        id: "pico-side-table-ink",
        name: "Ink",
        color: "#232323",
        colorFamily: "black",
        image: null,
        stock: 12
      },
      {
        id: "pico-side-table-sage",
        name: "Sage",
        color: "#909980",
        colorFamily: "green",
        image: null,
        stock: 4
      }
    ]
  },

  // Field Writing Desk
  {
    id: "prd-018",
    name: "Field Writing Desk",
    slug: "field-writing-desk",
    category: "tables",
    subcategory: "desks",
    price: 19999,
    description: "A shallow drawer holds stationery beneath a 120 cm writing surface.",
    materials: [
      "wood",
      "metal"
    ],
    rooms: [
      "home-office"
    ],
    isBestseller: false,
    createdAt: "2026-12-06T00:00:00.000Z",
    variants: [
      {
        id: "field-writing-desk-natural-oak",
        name: "Natural Oak",
        color: "#C6A477",
        colorFamily: "brown",
        image: null,
        stock: 1
      },
      {
        id: "field-writing-desk-walnut",
        name: "Walnut",
        color: "#765039",
        colorFamily: "brown",
        image: null,
        stock: 6
      }
    ]
  },

  // Studio Desk
  {
    id: "prd-019",
    name: "Studio Desk",
    slug: "studio-desk",
    category: "tables",
    subcategory: "desks",
    price: 26999,
    description: "A rear cable slot and two drawers keep the 140 cm work surface clear.",
    materials: [
      "wood"
    ],
    rooms: [
      "home-office",
      "bedroom"
    ],
    isBestseller: false,
    createdAt: "2026-10-30T00:00:00.000Z",
    variants: [
      {
        id: "studio-desk-walnut",
        name: "Walnut",
        color: "#765039",
        colorFamily: "brown",
        image: null,
        stock: 8
      },
      {
        id: "studio-desk-black-oak",
        name: "Black Oak",
        color: "#302D2A",
        colorFamily: "black",
        image: null,
        stock: 0
      }
    ]
  },

  // Alba Upholstered Bed
  {
    id: "prd-020",
    name: "Alba Upholstered Bed",
    slug: "alba-upholstered-bed",
    category: "beds",
    subcategory: "upholstered-beds",
    price: 46999,
    description: "A padded queen-size headboard with rounded edges supports upright reading.",
    materials: [
      "fabric",
      "wood"
    ],
    rooms: [
      "bedroom"
    ],
    isBestseller: false,
    createdAt: "2026-09-23T00:00:00.000Z",
    variants: [
      {
        id: "alba-upholstered-bed-oatmeal",
        name: "Oatmeal",
        color: "#D8CEBC",
        colorFamily: "beige",
        image: null,
        stock: 2
      },
      {
        id: "alba-upholstered-bed-charcoal",
        name: "Charcoal",
        color: "#484744",
        colorFamily: "grey",
        image: null,
        stock: 7
      }
    ]
  },

  // Tuck Storage Bed
  {
    id: "prd-021",
    name: "Tuck Storage Bed",
    slug: "tuck-storage-bed",
    category: "beds",
    subcategory: "storage-beds",
    price: 52999,
    description: "A lift-up queen platform opens to a full-width compartment for extra bedding.",
    materials: [
      "wood",
      "metal"
    ],
    rooms: [
      "bedroom"
    ],
    isBestseller: true,
    createdAt: "2026-08-17T00:00:00.000Z",
    variants: [
      {
        id: "tuck-storage-bed-walnut",
        name: "Walnut",
        color: "#765039",
        colorFamily: "brown",
        image: null,
        stock: 9
      },
      {
        id: "tuck-storage-bed-natural-oak",
        name: "Natural Oak",
        color: "#C6A477",
        colorFamily: "brown",
        image: null,
        stock: 1
      }
    ]
  },

  // Kora Platform Bed
  {
    id: "prd-022",
    name: "Kora Platform Bed",
    slug: "kora-platform-bed",
    category: "beds",
    subcategory: "platform-beds",
    price: 34999,
    description: "A low king-size frame with recessed legs leaves the timber edge in view.",
    materials: [
      "wood"
    ],
    rooms: [
      "bedroom"
    ],
    isBestseller: false,
    createdAt: "2026-12-15T00:00:00.000Z",
    variants: [
      {
        id: "kora-platform-bed-black-oak",
        name: "Black Oak",
        color: "#302D2A",
        colorFamily: "black",
        image: null,
        stock: 3
      },
      {
        id: "kora-platform-bed-natural-oak",
        name: "Natural Oak",
        color: "#C6A477",
        colorFamily: "brown",
        image: null,
        stock: 8
      }
    ]
  },

  // Ladder Shelf
  {
    id: "prd-023",
    name: "Ladder Shelf",
    slug: "ladder-shelf",
    category: "storage",
    subcategory: "shelving",
    price: 13999,
    description: "Five open shelves grow deeper towards the base for books and larger objects.",
    materials: [
      "wood",
      "metal"
    ],
    rooms: [
      "living-room",
      "home-office"
    ],
    isBestseller: false,
    createdAt: "2026-11-08T00:00:00.000Z",
    variants: [
      {
        id: "ladder-shelf-natural-oak",
        name: "Natural Oak",
        color: "#C6A477",
        colorFamily: "brown",
        image: null,
        stock: 10
      },
      {
        id: "ladder-shelf-black-oak",
        name: "Black Oak",
        color: "#302D2A",
        colorFamily: "black",
        image: null,
        stock: 2
      }
    ]
  },

  // Grid Bookcase
  {
    id: "prd-024",
    name: "Grid Bookcase",
    slug: "grid-bookcase",
    category: "storage",
    subcategory: "shelving",
    price: 24999,
    description: "Nine square compartments divide books, records and display pieces.",
    materials: [
      "wood"
    ],
    rooms: [
      "living-room",
      "home-office"
    ],
    isBestseller: false,
    createdAt: "2026-10-02T00:00:00.000Z",
    variants: [
      {
        id: "grid-bookcase-walnut",
        name: "Walnut",
        color: "#765039",
        colorFamily: "brown",
        image: null,
        stock: 4
      },
      {
        id: "grid-bookcase-natural-oak",
        name: "Natural Oak",
        color: "#C6A477",
        colorFamily: "brown",
        image: null,
        stock: 9
      }
    ]
  },

  // Slat Sideboard
  {
    id: "prd-025",
    name: "Slat Sideboard",
    slug: "slat-sideboard",
    category: "storage",
    subcategory: "sideboards",
    price: 36999,
    description: "Sliding slatted doors conceal adjustable shelves for tableware and serving dishes.",
    materials: [
      "wood"
    ],
    rooms: [
      "dining-room",
      "living-room"
    ],
    isBestseller: false,
    createdAt: "2026-08-26T00:00:00.000Z",
    variants: [
      {
        id: "slat-sideboard-walnut",
        name: "Walnut",
        color: "#765039",
        colorFamily: "brown",
        image: null,
        stock: 11
      },
      {
        id: "slat-sideboard-black-oak",
        name: "Black Oak",
        color: "#302D2A",
        colorFamily: "black",
        image: null,
        stock: 3
      }
    ]
  },

  // Folio Cabinet
  {
    id: "prd-026",
    name: "Folio Cabinet",
    slug: "folio-cabinet",
    category: "storage",
    subcategory: "cabinets",
    price: 28499,
    description: "Fluted glass doors soften the view of the shelves inside a tall timber cabinet.",
    materials: [
      "wood",
      "glass"
    ],
    rooms: [
      "dining-room",
      "home-office"
    ],
    isBestseller: false,
    createdAt: "2026-07-20T00:00:00.000Z",
    variants: [
      {
        id: "folio-cabinet-natural-oak",
        name: "Natural Oak",
        color: "#C6A477",
        colorFamily: "brown",
        image: null,
        stock: 5
      },
      {
        id: "folio-cabinet-walnut",
        name: "Walnut",
        color: "#765039",
        colorFamily: "brown",
        image: null,
        stock: 0
      }
    ]
  },

  // Dot Bedside Table
  {
    id: "prd-027",
    name: "Dot Bedside Table",
    slug: "dot-bedside-table",
    category: "storage",
    subcategory: "bedside-tables",
    price: 8999,
    description: "A single drawer and an open shelf keep nightly essentials within reach.",
    materials: [
      "wood"
    ],
    rooms: [
      "bedroom"
    ],
    isBestseller: true,
    createdAt: "2026-11-17T00:00:00.000Z",
    variants: [
      {
        id: "dot-bedside-table-natural-oak",
        name: "Natural Oak",
        color: "#C6A477",
        colorFamily: "brown",
        image: null,
        stock: 12
      },
      {
        id: "dot-bedside-table-walnut",
        name: "Walnut",
        color: "#765039",
        colorFamily: "brown",
        image: null,
        stock: 4
      },
      {
        id: "dot-bedside-table-black-oak",
        name: "Black Oak",
        color: "#302D2A",
        colorFamily: "black",
        image: null,
        stock: 9
      }
    ]
  },

  // Halo Floor Lamp
  {
    id: "prd-028",
    name: "Halo Floor Lamp",
    slug: "halo-floor-lamp",
    category: "lighting",
    subcategory: "floor-lamps",
    price: 11999,
    description: "An opal glass globe diffuses light above a slender metal stem and weighted base.",
    materials: [
      "metal",
      "glass"
    ],
    rooms: [
      "living-room",
      "bedroom"
    ],
    isBestseller: false,
    createdAt: "2026-10-11T00:00:00.000Z",
    variants: [
      {
        id: "halo-floor-lamp-brass",
        name: "Brass",
        color: "#B49052",
        colorFamily: "gold",
        image: null,
        stock: 6
      },
      {
        id: "halo-floor-lamp-ink",
        name: "Ink",
        color: "#232323",
        colorFamily: "black",
        image: null,
        stock: 11
      }
    ]
  },

  // Bend Task Lamp
  {
    id: "prd-029",
    name: "Bend Task Lamp",
    slug: "bend-task-lamp",
    category: "lighting",
    subcategory: "table-lamps",
    price: 4499,
    description: "A tilting shade directs light across a desk or bedside table.",
    materials: [
      "metal"
    ],
    rooms: [
      "home-office",
      "bedroom"
    ],
    isBestseller: true,
    createdAt: "2026-09-04T00:00:00.000Z",
    variants: [
      {
        id: "bend-task-lamp-ink",
        name: "Ink",
        color: "#232323",
        colorFamily: "black",
        image: null,
        stock: 13
      },
      {
        id: "bend-task-lamp-sage",
        name: "Sage",
        color: "#909980",
        colorFamily: "green",
        image: null,
        stock: 5
      },
      {
        id: "bend-task-lamp-ivory",
        name: "Ivory",
        color: "#F2EDE2",
        colorFamily: "white",
        image: null,
        stock: 10
      }
    ]
  },

  // Pebble Table Lamp
  {
    id: "prd-030",
    name: "Pebble Table Lamp",
    slug: "pebble-table-lamp",
    category: "lighting",
    subcategory: "table-lamps",
    price: 5999,
    description: "A linen shade sits above a hand-finished ceramic base with a flattened oval profile.",
    materials: [
      "ceramic",
      "fabric"
    ],
    rooms: [
      "bedroom",
      "living-room"
    ],
    isBestseller: false,
    createdAt: "2026-07-29T00:00:00.000Z",
    variants: [
      {
        id: "pebble-table-lamp-clay",
        name: "Clay",
        color: "#B86E50",
        colorFamily: "orange",
        image: null,
        stock: 7
      },
      {
        id: "pebble-table-lamp-chalk",
        name: "Chalk",
        color: "#F5F3EB",
        colorFamily: "white",
        image: null,
        stock: 12
      }
    ]
  },

  // Bell Pendant Light
  {
    id: "prd-031",
    name: "Bell Pendant Light",
    slug: "bell-pendant-light",
    category: "lighting",
    subcategory: "pendant-lights",
    price: 7499,
    description: "A wide metal shade directs light down over a dining table or counter.",
    materials: [
      "metal"
    ],
    rooms: [
      "dining-room"
    ],
    isBestseller: false,
    createdAt: "2026-11-26T00:00:00.000Z",
    variants: [
      {
        id: "bell-pendant-light-ivory",
        name: "Ivory",
        color: "#F2EDE2",
        colorFamily: "white",
        image: null,
        stock: 1
      },
      {
        id: "bell-pendant-light-ink",
        name: "Ink",
        color: "#232323",
        colorFamily: "black",
        image: null,
        stock: 6
      }
    ]
  },

  // Drift Wool Rug
  {
    id: "prd-032",
    name: "Drift Wool Rug",
    slug: "drift-wool-rug",
    category: "accessories",
    subcategory: "rugs",
    price: 14999,
    description: "A flatwoven 160 by 230 cm wool rug with a subtle tonal border.",
    materials: [
      "wool"
    ],
    rooms: [
      "living-room",
      "bedroom"
    ],
    isBestseller: false,
    createdAt: "2026-10-20T00:00:00.000Z",
    variants: [
      {
        id: "drift-wool-rug-sand",
        name: "Sand",
        color: "#D9C9AF",
        colorFamily: "beige",
        image: null,
        stock: 8
      },
      {
        id: "drift-wool-rug-charcoal",
        name: "Charcoal",
        color: "#484744",
        colorFamily: "grey",
        image: null,
        stock: 13
      }
    ]
  },

  // Tide Runner
  {
    id: "prd-033",
    name: "Tide Runner",
    slug: "tide-runner",
    category: "accessories",
    subcategory: "rugs",
    price: 4999,
    description: "A narrow cotton runner with woven stripes for the space beside a bed or desk.",
    materials: [
      "cotton"
    ],
    rooms: [
      "bedroom",
      "home-office"
    ],
    isBestseller: false,
    createdAt: "2026-09-13T00:00:00.000Z",
    variants: [
      {
        id: "tide-runner-rust",
        name: "Rust",
        color: "#A45135",
        colorFamily: "orange",
        image: null,
        stock: 2
      },
      {
        id: "tide-runner-olive",
        name: "Olive",
        color: "#777A58",
        colorFamily: "green",
        image: null,
        stock: 0
      }
    ]
  },

  // Frame Wall Mirror
  {
    id: "prd-034",
    name: "Frame Wall Mirror",
    slug: "frame-wall-mirror",
    category: "accessories",
    subcategory: "mirrors",
    price: 8499,
    description: "A slim metal rim surrounds a 75 cm circular mirror.",
    materials: [
      "glass",
      "metal"
    ],
    rooms: [
      "bedroom",
      "living-room"
    ],
    isBestseller: false,
    createdAt: "2026-08-07T00:00:00.000Z",
    variants: [
      {
        id: "frame-wall-mirror-brass",
        name: "Brass",
        color: "#B49052",
        colorFamily: "gold",
        image: null,
        stock: 9
      },
      {
        id: "frame-wall-mirror-ink",
        name: "Ink",
        color: "#232323",
        colorFamily: "black",
        image: null,
        stock: 1
      }
    ]
  },

  // Fold Cushion
  {
    id: "prd-035",
    name: "Fold Cushion",
    slug: "fold-cushion",
    category: "accessories",
    subcategory: "cushions",
    price: 1499,
    description: "A 45 cm cotton cushion with a tucked seam and removable cover.",
    materials: [
      "cotton"
    ],
    rooms: [
      "living-room",
      "bedroom"
    ],
    isBestseller: true,
    createdAt: "2026-12-05T00:00:00.000Z",
    variants: [
      {
        id: "fold-cushion-terracotta",
        name: "Terracotta",
        color: "#B35F40",
        colorFamily: "orange",
        image: null,
        stock: 3
      },
      {
        id: "fold-cushion-forest",
        name: "Forest",
        color: "#405648",
        colorFamily: "green",
        image: null,
        stock: 8
      },
      {
        id: "fold-cushion-sand",
        name: "Sand",
        color: "#D9C9AF",
        colorFamily: "beige",
        image: null,
        stock: 13
      }
    ]
  },

  // Rill Vase
  {
    id: "prd-036",
    name: "Rill Vase",
    slug: "rill-vase",
    category: "accessories",
    subcategory: "decor",
    price: 2499,
    description: "Vertical grooves run around a glazed ceramic vessel with a narrow opening for cut stems.",
    materials: [
      "ceramic"
    ],
    rooms: [
      "living-room",
      "dining-room"
    ],
    isBestseller: false,
    createdAt: "2026-10-29T00:00:00.000Z",
    variants: [
      {
        id: "rill-vase-chalk",
        name: "Chalk",
        color: "#F5F3EB",
        colorFamily: "white",
        image: null,
        stock: 10
      },
      {
        id: "rill-vase-clay",
        name: "Clay",
        color: "#B86E50",
        colorFamily: "orange",
        image: null,
        stock: 2
      }
    ]
  }
];