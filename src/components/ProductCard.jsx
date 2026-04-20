'use client';

import React from 'react';
import Link from 'next/link';
import ImageComponent from './shared/ImageComponent';
import { ArrowBigLeft, ArrowLeft, ArrowRight } from 'lucide-react';

/**
 * ProductCard Component
 * Displays a single product card with image, title, and price
 * The entire card is a clickable link to the product details page
 */
const ProductCard = ({ product }) => {
  if (!product) return null;

  const productDetailsUrl = `/products/${product.slug || product.id}`;
  
  // Support both API format (title) and internal format (name)
  const productName = product.title || product.name;
  const productImage = product.image || product.primary_image;
  const productPrice = product.price;
  const productSalePrice = product.salePrice || product.sale_price;
  const hasSale = productSalePrice && productSalePrice < productPrice;

  return (
    <Link href={productDetailsUrl}>
      <div 
        className="relative rounded-sm overflow-hidden shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer group h-full flex flex-col bg-white border border-gray-300"
      >
        {/* Badge */}
        {product.badge && (
          <div className="absolute top-2 right-3 z-10">
            <span className="px-3 py-1 text-xs font-semibold text-white bg-(--accent-main) rounded-sm">
              {product.badge}
            </span>
          </div>
        )}

        <div className='absolute top-1/2 left-0 transform z-10 flex items-center gap-1 px-3 py-1 text-xs font-semibold text-white bg-(--accent-main) rounded-r-full opacity-0 group-hover:opacity-100 -translate-x-2.5 group-hover:translate-x-0 transition-all duration-300'>
          Check now
          <span><ArrowRight size={16} /></span>
        </div>

        {/* Product Image */}
        <div className="relative overflow-hidden aspect-square shrink-0 group-hover:scale-110 transition-transform duration-300 bg-gray-50">
          <ImageComponent
            src={productImage}
            alt={productName}
            width={300}
            height={300}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Product Info */}
        <div className="px-2 pb-2 pt-5 flex flex-col grow">
          {/* Product Title */}
          <h3 className="text-sm font-semibold mb-2 leading-tight text-(--accent-main) truncate">
            {productName}
          </h3>

          {/* Price */}
          <div className="mt-auto">
            {hasSale ? (
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <span className="text-lg font-bold text-gray-600">
                  C$ {parseFloat(productSalePrice).toFixed(2)}
                </span>
                <span className="text-sm line-through text-gray-500">
                  C$ {parseFloat(productPrice).toFixed(2)}
                </span>
              </div>
            ) : (
              <span className="text-lg font-bold text-gray-600">
                C$ {parseFloat(productPrice).toFixed(2)}
              </span>
            )}
          </div>

          {/* <button className='border-2 border-gray-400 mt-4 bg-(--accent-light) hover:bg-gray-400 rounded-sm py-2'>Add to Cart</button> */}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
