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
  title: "Explore Living Room",
  path: "/collections/living-room",
  image:
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80",
  alt: "Modern living room with contemporary furniture",
};

export const collections = [
  {
    id: "living-room",
    title: "Living Room",
    path: "/collections/living-room",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80",
    alt: "Contemporary living room with warm natural lighting",
  },
  {
    id: "bedroom",
    title: "Bedroom",
    path: "/collections/bedroom",
    image:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80",
    alt: "Modern bedroom with neutral colours and soft bedding",
  },
  {
    id: "dining-room",
    title: "Dining Room",
    path: "/collections/dining-room",
    image:
      "https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=800&q=80",
    alt: "Contemporary dining area with a table and chairs",
  },
  {
    id: "home-office",
    title: "Home Office",
    path: "/collections/home-office",
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=800&q=80",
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
      path: collection.path,
    })),
  },
  {
    id: "explore",
    title: "Explore",
    links: [
      {
        label: "About Oakly",
        path: "/about",
      },
      {
        label: "All Collections",
        path: "/collections",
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