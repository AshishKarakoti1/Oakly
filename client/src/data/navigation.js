export const shopCategories = [
  {
    title: "Furniture",
    links: [
      {
        label: "Sofas & Sectionals",
        path: "/shop/sofas",
      },
      {
        label: "Chairs",
        path: "/shop/chairs",
      },
      {
        label: "Beds",
        path: "/shop/beds",
      },
      {
        label: "Tables",
        path: "/shop/tables",
      },
      {
        label: "Storage",
        path: "/shop/storage",
      },
      {
        label: "Desks",
        path: "/shop/desks",
      },
    ],
  },
  {
    title: "Home Decor",
    links: [
      {
        label: "Lighting",
        path: "/shop/lighting",
      },
      {
        label: "Rugs",
        path: "/shop/rugs",
      },
      {
        label: "Mirrors",
        path: "/shop/mirrors",
      },
      {
        label: "Cushions",
        path: "/shop/cushions",
      },
      {
        label: "Accessories",
        path: "/shop/accessories",
      },
    ],
  },
  {
    title: "Discover",
    links: [
      {
        label: "Shop All",
        path: "/shop",
      },
      {
        label: "New Arrivals",
        path: "/shop?sort=newest",
      },
      {
        label: "Bestsellers",
        path: "/shop?sort=bestsellers",
      },
    ],
  },
];

export const shopFeatured = {
  title: "Living Room",
  image:
    "/images/unsplash/living-room.webp",
  alt: "Modern living room with contemporary furniture",
};

export const collections = [
  {
    id: "living-room",
    title: "Living Room",
    image:
      "/images/unsplash/living-room.webp",
    alt: "Contemporary living room with warm natural lighting",
  },
  {
    id: "bedroom",
    title: "Bedroom",
    image:
      "/images/unsplash/bedroom.webp",
    alt: "Modern bedroom with neutral colours and soft bedding",
  },
  {
    id: "dining-room",
    title: "Dining Room",
    image:
      "/images/unsplash/dining-room.webp",
    alt: "Contemporary dining area with a table and chairs",
  },
  {
    id: "home-office",
    title: "Home Office",
    image:
      "/images/unsplash/home-office.webp",
    alt: "Bright modern workspace with office furniture",
  },
];

export const footerGroups = [
  {
    id: "shop",
    title: "Shop",
    links: [
      {
        label: "Shop All",
        path: "/shop",
      },
      {
        label: "New Arrivals",
        path: "/shop?sort=newest",
      },
      {
        label: "Bestsellers",
        path: "/shop?sort=bestsellers",
      },
    ],
  },
  {
    id: "collections",
    title: "Collections",
    links: collections.map((collection) => ({
      label: collection.title,
    })),
  },
  {
    id: "explore",
    title: "Explore",
    links: [
      {
        label: "About Oakly",
      },
      {
        label: "Search",
        path: "/search",
      },
    ],
  },
  {
    id: "account",
    title: "Account",
    links: [
      {
        label: "My Account",
        path: "/account",
      },
      {
        label: "My Orders",
        path: "/account/orders",
      },
      {
        label: "Wishlist",
        path: "/wishlist",
      },
      {
        label: "Shopping Cart",
        path: "/cart",
      },
    ],
  },
];