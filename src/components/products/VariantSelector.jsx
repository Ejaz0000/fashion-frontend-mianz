'use client';

import React from 'react';

/**
 * VariantSelector Component
 * Displays available product attributes (Color, Size, Material, etc.) and allows users to select them
 * 
 * @param {Array} availableAttributes - Array of attribute objects with type and values
 * @param {Array} variants - Array of all product variants to check availability
 * @param {Object} selectedAttributes - Currently selected attributes {type: value}
 * @param {Function} onAttributeChange - Callback when an attribute is selected
 */
const VariantSelector = ({ availableAttributes, variants, selectedAttributes, onAttributeChange }) => {
  const extractColorCode = (value) => {
    const match = String(value).match(/#[0-9a-fA-F]{3,8}/);
    return match ? match[0] : null;
  };

  const extractColorName = (value) => String(value).split('-')[0].trim();

  
  return (
    <div className="space-y-6">
      {availableAttributes.map((attribute) => (
        <div key={attribute.type}>
          <h3 className="text-sm font-semibold capitalize mb-3 text-gray-800">
            Select {attribute.type}
          </h3>
          <div className="flex flex-wrap gap-3">
            {attribute.values.map((value) => {
              const isSelected = selectedAttributes[attribute.type] === value;
              const isColorType = ['color', 'colors'].includes(
                String(attribute.type).toLowerCase(),
              );
              const colorCode = isColorType ? extractColorCode(value) : null;
              const colorName = isColorType ? extractColorName(value) : String(value);
              
              if (isColorType) {
                return (
                  <button
                    key={value}
                    onClick={() => onAttributeChange(attribute.type, value)}
                    className={`relative w-10 h-10 rounded-sm border-2 transition-all cursor-pointer ${
                      isSelected ? 'ring-1 ring-offset-2 ring-gray-600' : ''
                    }`}
                    style={{
                      borderColor: isSelected
                        ? 'var(--neutral-gray300)'
                        : 'var(--accent-light)',
                      backgroundColor: colorCode || 'transparent',
                    }}
                    title={colorName}
                    aria-label={colorName}
                  >
                    {!colorCode && (
                      <span className="text-[10px] px-1 text-(--accent-light)">
                        {colorName}
                      </span>
                    )}
                  </button>
                );
              }

              return (
                <button
                  key={value}
                  onClick={() => onAttributeChange(attribute.type, value)}
                  className={`px-4 py-2 rounded-md border-2 font-medium text-sm transition-all cursor-pointer ${
                    isSelected
                      ? 'border-gray-600 bg-gray-100'
                      : 'border-gray-400 hover:border-gray-500'
                  }`}
                  style={{
                    backgroundColor: isSelected ? 'rgba(29, 35, 48, 0.1)' : 'inherit',
                    color: isSelected ? 'var(--neutral-gray800)' : 'var(--accent-light)',
                  }}
                >
                  {value}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default VariantSelector;
