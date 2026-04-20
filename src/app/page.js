import { cookies } from "next/headers";
import HeroCarousel from "@/components/sections/HeroCarousel";
import Categories from "@/components/sections/Categories";
import FeaturedProducts from "@/components/sections/FeaturedProducts";
import NewProducts from "@/components/sections/NewProducts";
import BrandsCarousel from "@/components/sections/BrandsCarousel";
import { axiosInstance } from "@/utils/axiosInstance";
import Benefits from "@/components/sections/Benefits";
import ExtraBanner from "@/components/sections/ExtraBanner";
import TopCollections from "@/components/sections/TopCollections";

export const metadata = {
  title: "Mianz Fashion - New Arrivals & Best Sellers | Shop Online",
  description:
    "Shop new arrivals, featured picks, and top collections for men, women, and kids at Mianz Fashion. Find jackets, t-shirts, pants, and more in one place.",
  keywords:
    "Mianz Fashion, fashion ecommerce, men's fashion, women's fashion, kids fashion, new arrivals, featured products, online clothing store",
  authors: [{ name: "Mianz Fashion" }],
  openGraph: {
    title: "Mianz Fashion - New Arrivals & Best Sellers",
    description:
      "Discover curated fashion collections and best-selling styles at Mianz Fashion.",
    type: "website",
    locale: "en_US",
  },
};

/**
 * Landing Page Component (Server-Side Rendered)
 *
 * Fetches homepage data from API and renders all sections:
 * 1. Hero Carousel (from API banners)
 * 2. Categories (static data)
 * 3. Featured Products (from API)
 * 4. New Products (from API)
 * 5. Brands Carousel (static data)
 */

// Fetch homepage data on the server
async function getHomepageData() {
  try {
    // Get token from cookies (server-side)
    const cookieStore = await cookies();
    const token = cookieStore.get("user_token")?.value;

    // Make request with token in headers
    const response = await axiosInstance.get("/homepage", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (response.data && response.data.status) {
      return response.data.data;
    }

    // Return null if API fails
    return null;
  } catch (error) {
    console.error("Error fetching homepage data:", error.message);
    // Return null on error, fallback to static data
    return null;
  }
}

export default async function Home() {
  // Fetch data from API
  const apiData = await getHomepageData();

  // Extract sections from API data
  const allBanners = apiData?.banners || [];
  const banners = allBanners?.slice(0, 3);
  const extraBanners = allBanners.slice(3);
  const collections = apiData?.collections || [];
  const brands = apiData?.brands || [];
  const featuredSection = apiData?.featured_sections?.find(
    (section) => section.section_type === "featured",
  );
  const newSection = apiData?.featured_sections?.find(
    (section) => section.section_type === "new",
  );

  return (
    <main className="w-full">
      {/* Hero Carousel Section */}
      <section className="b-4 bg-white">
        <div className="">
          <HeroCarousel banners={banners} />
        </div>
      </section>

      {/* Categories Section */}
      {/* <Categories categories={categories} /> */}
      <TopCollections collections={collections} />

      {
        extraBanners?.[0] && (
          <ExtraBanner {...extraBanners[0]} />
        )
      }

      {/* Featured Products Section */}
      <FeaturedProducts featuredSection={featuredSection} />

      {/* New Products Section */}
      <NewProducts newSection={newSection} />

      {
        extraBanners?.[1] && (
          <ExtraBanner {...extraBanners[1]} />
        )
      }

      {/* Brands Carousel Section */}
      <BrandsCarousel brands={brands} />
    </main>
  );
}
