import React, { useState } from 'react';
import {
  SignalCategory,
  SIGNAL_CATEGORIES,
  CATEGORY_LABELS,
} from '../types';
import { getCategoryColor, getCategoryIcon } from '../utils/colors';

interface SignalFormProps {
  lat: number;
  lng: number;
  onSubmit: (category: SignalCategory, note?: string) => void;
  onCancel: () => void;
}

export const SignalForm: React.FC<SignalFormProps> = ({
  lat,
  lng,
  onSubmit,
  onCancel,
}) => {
  const [category, setCategory] = useState<SignalCategory>('police_patrol');
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(category, note.trim() || undefined);
  };

  return (
    <div className="signal-form-overlay" onClick={onCancel}>
      <form
        className="signal-form"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="form-header">
          <h2>Report Signal</h2>
          <button type="button" className="form-close" onClick={onCancel}>
            ×
          </button>
        </div>

        <div className="form-coords">
          {lat.toFixed(5)}, {lng.toFixed(5)}
        </div>

        <div className="form-categories">
          {SIGNAL_CATEGORIES.map((cat) => (
            <label
              key={cat}
              className={`form-cat-option ${category === cat ? 'selected' : ''}`}
              style={{
                borderColor:
                  category === cat ? getCategoryColor(cat) : 'transparent',
              }}
            >
              <input
                type="radio"
                name="category"
                value={cat}
                checked={category === cat}
                onChange={() => setCategory(cat)}
              />
              <span className="form-cat-icon">{getCategoryIcon(cat)}</span>
              <span className="form-cat-label">{CATEGORY_LABELS[cat]}</span>
            </label>
          ))}
        </div>

        <textarea
          className="form-note"
          placeholder="Optional note (max 200 chars)"
          maxLength={200}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
        />

        <div className="form-actions">
          <button type="button" className="btn-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn-submit">
            Place Signal
          </button>
        </div>
      </form>
    </div>
  );
};