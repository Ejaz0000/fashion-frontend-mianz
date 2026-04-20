"use client";

import React from "react";
import ProductCard from "../ProductCard";
import FeaturedProductCard from "../FeaturedProductCard";
import Link from "next/link";

/**
 * FeaturedProducts Component
 * Displays featured products in a responsive grid using the ProductCard component
 *
 * Props:
 * - featuredSection: Featured section object from API
 */

const FeaturedProducts = ({ featuredSection }) => {
  if (!featuredSection) return null;

  const title = featuredSection.title || "Featured Products";
  const subtitle = featuredSection.subtitle || "";

  // Transform API products data
  const products = (featuredSection.products || []).map((product) => ({
    id: product.id,
    name: product.title,
    slug: product.slug,
    price: parseFloat(product.price),
    salePrice: product.sale_price ? parseFloat(product.sale_price) : null,
    image: product.primary_image || "/placeholder-image.jpg",
    rating: 4.5,
    reviews: 0,
    badge: product.is_on_sale ? "Sale" : null,
  }));

  return (
    <section className="w-full bg-gray-100 py-16 px-4 md:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto">
        {/* Section Title */}
        <div className="mb-12 flex justify-between items-center">
          <div>
            <h2 className="text-4xl font-normal mb-4 text-gray-600">
              {title}
            </h2>
            <div
              className="w-20 h-1 rounded-full"
              style={{ backgroundColor: "var(--accent-orange)" }}
            />
          </div>
          <div className="text-right">
            <Link
              href="/products"
              className="text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
            >
              View All
            </Link>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product, idx) => (
            <FeaturedProductCard key={product.id || idx} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
