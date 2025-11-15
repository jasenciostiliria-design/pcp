
import React from 'react';
import type { HarmCategory } from '../types.ts';

interface CategoryButtonProps {
  category: HarmCategory;
  isSelected: boolean;
  onClick: () => void;
  disabled: boolean;
}

const CategoryButton: React.FC<CategoryButtonProps> = ({ category, isSelected, onClick, disabled }) => {
  const baseClasses = "px-4 py-2 text-sm font-medium rounded-full border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800";
  const selectedClasses = "bg-blue-500 border-blue-400 text-white shadow-md";
  const unselectedClasses = "bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600 hover:border-gray-500";
  const disabledClasses = "disabled:opacity-50 disabled:cursor-not-allowed";

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${isSelected ? selectedClasses : unselectedClasses} ${disabledClasses}`}
      aria-pressed={isSelected}
      title={category.description}
    >
      {category.name}
    </button>
  );
};

export default CategoryButton;
