import PageMeta from "../components/common/PageMeta";
import Hero from "../components/home/Hero";
import BrandIntro from "../components/home/BrandIntro";
import ShopByCategory from "../components/home/ShopByCategory";
import FeaturedCollection from "../components/home/FeaturedCollection";
import Bestsellers from "../components/home/Bestsellers";
import ShopByRoom from "../components/home/ShopByRoom";
import BrandStory from "../components/home/BrandStory";

const Home = () => {
  return (
    <>
      <PageMeta image="/images/unsplash/hero.webp" />
      <Hero />
      <BrandIntro />
      <ShopByCategory />
      <FeaturedCollection />
      <Bestsellers />
      <ShopByRoom />
      <BrandStory />
    </>
  );
};

export default Home;