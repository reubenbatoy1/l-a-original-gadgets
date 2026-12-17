import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { formatPhp } from '../data/fallbackData';
import { fetchSearchSuggestions, type SearchSuggestion } from '../services/catalogService';

interface SearchAutocompleteProps {
  value: string;
  onChange: (next: string) => void;
  onSubmit: (query: string) => void;
  onSelectSuggestion?: (item: SearchSuggestion) => void;
  placeholder?: string;
  ariaLabel?: string;
  includeInactive?: boolean;
  inputClassName?: string;
}

export function SearchAutocomplete({
  value,
  onChange,
  onSubmit,
  onSelectSuggestion,
  placeholder = 'Search gadgets...',
  ariaLabel = 'Search gadgets',
  includeInactive = false,
  inputClassName = 'w-full rounded-lg border border-surface-container-high bg-surface-container-low py-2.5 pr-3 pl-9 text-sm text-on-surface placeholder:text-secondary',
}: SearchAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = value.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      fetchSearchSuggestions(trimmed, includeInactive).then((rows) => {
        if (!cancelled) {
          setSuggestions(rows);
          setOpen(rows.length > 0);
          setActiveIndex(-1);
        }
      });
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [value, includeInactive]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const pickSuggestion = (item: SearchSuggestion) => {
    onChange(item.title);
    setOpen(false);
    setActiveIndex(-1);
    if (onSelectSuggestion) {
      onSelectSuggestion(item);
    } else {
      onSubmit(item.title);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      pickSuggestion(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div ref={containerRef} className="relative flex-1">
      <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-secondary" />
      <input
        type="search"
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => {
          if (suggestions.length > 0) setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={inputClassName}
      />

      {open && suggestions.length > 0 && (
        <ul
          role="listbox"
          className="absolute right-0 left-0 z-40 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-surface-container-high bg-surface-container-lowest p-1.5 shadow-xl"
        >
          {suggestions.map((item, idx) => {
            const isHighlighted = idx === activeIndex;
            return (
              <li key={item.id} role="option" aria-selected={isHighlighted}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pickSuggestion(item)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                    isHighlighted ? 'bg-primary-fixed/35' : 'hover:bg-surface-container-low'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {item.front_image_url ? (
                      <img
                        src={item.front_image_url}
                        alt=""
                        className="h-8 w-8 shrink-0 rounded-md border border-surface-container-high object-cover"
                      />
                    ) : (
                      <div className="h-8 w-8 shrink-0 rounded-md bg-surface-container" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-display text-xs font-bold text-on-surface">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-secondary">{item.brand}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 font-label text-[10px] font-bold ${
                        item.stock_status === 'in_stock'
                          ? 'bg-emerald-soft text-emerald-trust'
                          : 'bg-surface-container text-secondary'
                      }`}
                    >
                      {item.stock_status === 'in_stock' ? 'In Stock' : 'Sold Out'}
                    </span>
                    <span className="font-display text-xs font-bold text-primary tabular-nums">
                      {formatPhp(item.price)}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
