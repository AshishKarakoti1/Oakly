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
    image: null,
  }));

export const featuredCollection = {
  id: "bedroom",
  label: "The Bedroom Collection",
  title: "A slower start to the day.",
  linkText: "Explore Bedroom",
  path: "/collections/bedroom",
  image: null,
  mobileImage: null,
  alt: "Oak bed with soft neutral bedding in a sunlit bedroom",
};