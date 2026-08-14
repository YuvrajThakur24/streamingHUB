/**
 * @file CategoryChips.tsx
 * @description Horizontal scrollable filter pills for quick discovery across video categories.
 */

import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { VideoCategory } from '../../types';

interface CategoryChipsProps {
  categories: VideoCategory[];
  selectedCategory: VideoCategory;
  onSelectCategory: (cat: VideoCategory) => void;
}

export const CategoryChips: React.FC<CategoryChipsProps> = ({
  categories,
  selectedCategory,
  onSelectCategory
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -250 : 250;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="relative flex items-center w-full py-3 mb-2 group">
      {/* Scroll Left Button */}
      <button
        id="scroll-categories-left-btn"
        onClick={() => scroll('left')}
        aria-label="Scroll categories left"
        className="hidden md:flex items-center justify-center absolute left-0 z-10 w-8 h-8 bg-[#16161B] text-[#EDEDED] rounded-full shadow-md border border-[#27272E] hover:scale-105 active:scale-95 transition-all"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      {/* Chips Container */}
      <div
        ref={scrollRef}
        id="category-chips-list"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth px-1 md:px-10 w-full"
      >
        {categories.map(category => {
          const isSelected = selectedCategory === category;
          return (
            <button
              key={category}
              id={`category-chip-${category.toLowerCase()}`}
              onClick={() => onSelectCategory(category)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-150 shrink-0 ${
                isSelected
                  ? 'bg-rose-600 text-white shadow-sm shadow-rose-600/30'
                  : 'bg-[#16161B] text-[#A1A1AA] hover:text-[#EDEDED] hover:bg-[#1E1E26] border border-[#27272E]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Scroll Right Button */}
      <button
        id="scroll-categories-right-btn"
        onClick={() => scroll('right')}
        aria-label="Scroll categories right"
        className="hidden md:flex items-center justify-center absolute right-0 z-10 w-8 h-8 bg-[#16161B] text-[#EDEDED] rounded-full shadow-md border border-[#27272E] hover:scale-105 active:scale-95 transition-all"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};
