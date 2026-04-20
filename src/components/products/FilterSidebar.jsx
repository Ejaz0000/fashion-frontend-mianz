'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';

const FilterSidebar = ({ 
  filters, 
  onFilterChange, 
  isOpen, 
  onClose,
  categories = [],
  brands = [],
  collection: collections = []
}) => {
  const [expandedSections, setExpandedSections] = useState({
    price: true,
    category: true,
    brand: false,
  });

  

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handlePriceChange = (type, value) => {
    onFilterChange({
      ...filters,
      priceRange: {
        ...filters.priceRange,
        [type]: parseFloat(value) || 0,
      },
    });
  };

  const handleCategoryChange = (categorySlug) => {
    const updatedCategories = filters.selectedCategories.includes(categorySlug)
      ? filters.selectedCategories.filter((c) => c !== categorySlug)
      : [...filters.selectedCategories, categorySlug];

    onFilterChange({
      ...filters,
      selectedCategories: updatedCategories,
    });
  };

  const groupedCategories = useMemo(() => {
    if (collections.length > 0) {
      return collections
        .map((item) => ({
          slug: item.slug,
          name: item.name,
          categories: categories.filter((category) => category.collection === item.slug),
        }))
        .filter((group) => group.categories.length > 0);
    }

    const groupedMap = categories.reduce((acc, category) => {
      const key = category.collection || 'other';
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(category);
      return acc;
    }, {});

    return Object.entries(groupedMap).map(([slug, groupCategories]) => ({
      slug,
      name: slug.charAt(0).toUpperCase() + slug.slice(1),
      categories: groupCategories,
    }));
  }, [categories, collections]);

  const handleCollectionChange = (collectionSlug) => {
    const selectedCollections = filters.selectedCollections || [];
    const updatedCollections = selectedCollections.includes(collectionSlug)
      ? selectedCollections.filter((slug) => slug !== collectionSlug)
      : [...selectedCollections, collectionSlug];

    onFilterChange({
      ...filters,
      selectedCollections: updatedCollections,
    });
  };

  const handleBrandChange = (brandSlug) => {
    const updatedBrands = filters.selectedBrands.includes(brandSlug)
      ? filters.selectedBrands.filter((b) => b !== brandSlug)
      : [...filters.selectedBrands, brandSlug];

    onFilterChange({
      ...filters,
      selectedBrands: updatedBrands,
    });
  };

  const handleResetFilters = () => {
    onFilterChange({
      priceRange: { min: 0, max: 25000 },
      selectedCategories: [],
      selectedBrands: [],
      selectedCollections: [],
    });
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static lg:rounded-sm lg:p-6 top-0 left-0 w-80 h-screen lg:h-auto bg-(--accent-main) z-50 lg:z-0 transform transition-transform duration-300 px-2 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } overflow-y-auto`}
      >
        <div className="p-6 lg:p-0">
          {/* Close Button (Mobile) */}
          <div className="flex justify-between items-center mb-6 lg:hidden">
            <h2 className="text-2xl font-bold text-gray-300">
              Filters
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-200 rounded-sm transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Reset Button */}
          <button
            onClick={handleResetFilters}
            className="w-full mb-6 py-2 px-4 border bg-(--accent-light) border-gray-300 rounded-sm font-semibold transition-colors hover:bg-gray-100 text-gray-300 hover:text-gray-600"
          >
            Reset Filters
          </button>

          {/* Price Filter */}
          <div className="mb-8 pb-8 border-b border-gray-200">
            <button
              onClick={() => toggleSection('price')}
              className="flex items-center justify-between w-full mb-4"
            >
              <h3 className="text-lg font-semibold text-gray-300">
                Price Range
              </h3>
              <ChevronDown
                size={20}
                className='text-gray-300'
                style={{
                  transform: expandedSections.price ? 'rotate(0deg)' : 'rotate(-90deg)',
                  transition: 'transform 300ms',
                }}
              />
            </button>

            {expandedSections.price && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--neutral-gray700)' }}>
                    Min Price
                  </label>
                  <input
                    type="number"
                    value={filters.priceRange.min}
                    onChange={(e) => handlePriceChange('min', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 bg-(--accent-light)"
                    style={{ '--tw-ring-color': 'var(--accent-main)', color: 'white' }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--neutral-gray700)' }}>
                    Max Price
                  </label>
                  <input
                    type="number"
                    value={filters.priceRange.max}
                    onChange={(e) => handlePriceChange('max', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 bg-(--accent-light)"
                    style={{ '--tw-ring-color': 'var(--accent-main)', color: 'white' }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Category Filter */}
          <div className="mb-8 pb-8 border-b border-gray-200">
            <button
              onClick={() => toggleSection('category')}
              className="flex items-center justify-between w-full mb-4"
            >
              <h3 className="text-lg font-semibold text-gray-300">
                Category
              </h3>
              <ChevronDown
                size={20}
                className='text-gray-300'
                style={{
                  transform: expandedSections.category ? 'rotate(0deg)' : 'rotate(-90deg)',
                  transition: 'transform 300ms',
                }}
              />
            </button>

            {expandedSections.category && (
              <div className="space-y-3">
                {groupedCategories.map((group) => {
                  const isGroupChecked = (filters.selectedCollections || []).includes(group.slug);

                  return (
                    <div key={group.slug} className="space-y-2">
                      <label className="flex items-center cursor-pointer border-b border-gray-700 pb-2">
                        <input
                          type="checkbox"
                          checked={isGroupChecked}
                          onChange={() => handleCollectionChange(group.slug)}
                          className="w-4 h-4 rounded"
                          style={{ accentColor: 'var(--accent-main)' }}
                        />
                        <span className="ml-3 text-sm font-semibold text-gray-200">
                          {group.name}
                        </span>
                      </label>

                      <div className="ml-7 space-y-2">
                        {group.categories.map((category) => (
                          <label key={category.slug} className="flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={filters.selectedCategories.includes(category.slug)}
                              onChange={() => handleCategoryChange(category.slug)}
                              className="w-4 h-4 rounded"
                              style={{ accentColor: 'var(--accent-main)' }}
                            />
                            <span className="ml-3 text-sm text-gray-300">
                              {category.name}
                              <span className="text-xs ml-1 text-gray-400">
                                ({category.product_count})
                              </span>
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Brand Filter */}
          <div className="mb-8">
            <button
              onClick={() => toggleSection('brand')}
              className="flex items-center justify-between w-full mb-4"
            >
              <h3 className="text-lg font-semibold text-gray-300">
                Brand
              </h3>
              <ChevronDown
                size={20}
                className='text-gray-300'
                style={{
                  transform: expandedSections.brand ? 'rotate(0deg)' : 'rotate(-90deg)',
                  transition: 'transform 300ms',
                }}
              />
            </button>

            {expandedSections.brand && (
              <div className="space-y-3">
                {brands.map((brand) => (
                  <label key={brand.slug} className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.selectedBrands.includes(brand.slug)}
                      onChange={() => handleBrandChange(brand.slug)}
                      className="w-4 h-4 rounded"
                      style={{ accentColor: 'var(--accent-main)' }}
                    />
                    <span className="ml-3 text-sm text-gray-300">
                      {brand.name}
                      <span className="text-xs ml-1 text-gray-400">
                        ({brand.product_count})
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

export default FilterSidebar;
