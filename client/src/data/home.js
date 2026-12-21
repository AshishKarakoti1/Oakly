import { shopCategories } from "./navigation";

const categoryLinks = shopCategories.flatMap(
  (group) => group.links
);

const featuredCategoryPaths = [
  "/shop/sofas",
  "/shop/beds",
  "/shop/chairs",
  "/shop/tables",
  "/shop/storage",
  "/shop/lighting",
  "/shop/accessories",
];

export const homeCategories = featuredCategoryPaths
  .map((path) =>
    categoryLinks.find((category) => category.path === path)
  )
  .filter(Boolean)
  .map((category) => ({
    ...category,
    image: "/images/unsplash/" + category.path.split("/").pop() + ".webp",
  }));

export const featuredCollection = {
  id: "bedroom",
  label: "The Bedroom Collection",
  title: "A slower start to the day.",
  image: "/images/unsplash/featured.webp",
  mobileImage: "/images/unsplash/featured-mobile.webp",
  alt: "Low wooden platform bed against a gallery wall",
};