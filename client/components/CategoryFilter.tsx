import React from 'react';
import { SignalCategory, SIGNAL_CATEGORIES, CATEGORY_LABELS } from '../types';
import { getCategoryColor, getCategoryIcon } from '../utils/colors';
import { useSignalContext } from '../context/SignalContext';

export const CategoryFilter: React.FC = () => {
  const { filters, toggleCategory } = useSignalContext();

  return (
    <div className="category-filter">
      <h3 className="filter-title">Categories</h3>
      <div className="filter-grid">
        {SIGNAL_CATEGORIES.map((cat) => {
          const active = filters.categories.has(cat);
          return (
            <button
              key={cat}
              className={`filter-chip ${active ? 'active' : ''}`}
              style={{
                borderColor: active ? getCategoryColor(cat) : 'transparent',
                opacity: active ? 1 : 0.4,
              }}
              onClick={() => toggleCategory(cat)}
            >
              <span className="filter-chip-icon">{getCategoryIcon(cat)}</span>
              <span className="filter-chip-label">{CATEGORY_LABELS[cat]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
