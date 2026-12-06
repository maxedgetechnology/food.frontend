import React from "react";
import { Search } from "lucide-react";

interface AutocompleteProps {
  label?: string;
  placeholder?: string;
  items: string[];
  onSelect?: (item: string) => void;
  className?: string;
}

export const Autocomplete: React.FC<AutocompleteProps> = ({
  label,
  placeholder = "Type to search...",
  items,
  onSelect,
  className = "",
}) => {
  const [query, setQuery] = React.useState("");
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredItems = React.useMemo(() => {
    if (!query) return items;
    return items.filter((item) =>
      item.toLowerCase().includes(query.toLowerCase())
    );
  }, [query, items]);

  const handleSelect = (item: string) => {
    setQuery(item);
    setIsOpen(false);
    if (onSelect) {
      onSelect(item);
    }
  };

  return (
    <div className={`w-full flex flex-col gap-1.5 ${className}`} ref={dropdownRef}>
      {label && (
        <label className="text-xs font-medium text-forest mb-0.5 block">
          {label}
        </label>
      )}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bark/25 pointer-events-none" />
        <input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="w-full bg-ivory border border-sand/20 rounded-lg pl-10 pr-4 py-2.5 text-sm text-forest placeholder-bark/25 outline-none focus:border-olive focus:ring-1 focus:ring-olive/20 transition-all"
        />

        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-cream border border-sand/15 rounded-xl shadow-md overflow-hidden z-20 max-h-48 overflow-y-auto transition-all">
            <div className="p-1">
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleSelect(item)}
                    className="w-full text-left px-3 py-2 text-sm text-forest rounded-lg hover:bg-forest/5 transition-colors cursor-pointer"
                  >
                    {item}
                  </button>
                ))
              ) : (
                <div className="px-3 py-2 text-xs text-bark/40">No materials found</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
