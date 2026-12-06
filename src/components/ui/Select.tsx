import React from "react";
import { X } from "lucide-react";

interface Option {
  value: string;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: Option[];
}

export const Select: React.FC<SelectProps> = ({
  label,
  options,
  className = "",
  ...props
}) => {
  return (
    <div className={`w-full flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-xs font-medium text-forest">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          className="w-full bg-ivory border border-sand/20 rounded-lg px-4 py-2.5 text-sm text-forest outline-none focus:border-olive transition-all appearance-none cursor-pointer"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%235C4A3A' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right 12px center",
          }}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

interface MultiSelectProps {
  label?: string;
  placeholder?: string;
  selectedItems: string[];
  onChange: (items: string[]) => void;
  className?: string;
}

export const MultiSelect: React.FC<MultiSelectProps> = ({
  label,
  placeholder = "Add...",
  selectedItems,
  onChange,
  className = "",
}) => {
  const [inputValue, setInputValue] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim()) {
      e.preventDefault();
      if (!selectedItems.includes(inputValue.trim())) {
        onChange([...selectedItems, inputValue.trim()]);
      }
      setInputValue("");
    } else if (e.key === "Backspace" && !inputValue && selectedItems.length > 0) {
      // Remove last item on backspace if input is empty
      onChange(selectedItems.slice(0, -1));
    }
  };

  const handleRemove = (itemToRemove: string) => {
    onChange(selectedItems.filter((item) => item !== itemToRemove));
  };

  return (
    <div className={`w-full flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-xs font-medium text-forest">
          {label}
        </label>
      )}
      <div
        className="flex flex-wrap gap-1.5 p-2 bg-ivory border border-sand/20 rounded-lg min-h-[42px] cursor-text focus-within:border-olive focus-within:ring-1 focus-within:ring-olive/20 transition-all"
        onClick={() => inputRef.current?.focus()}
      >
        {selectedItems.map((item, index) => {
          // Alternative coloring for chips
          const colorClass = index % 2 === 0 ? "bg-forest" : "bg-olive";
          return (
            <span
              key={item}
              className={`inline-flex items-center gap-1 text-cream text-[10px] px-2.5 py-1 rounded-full ${colorClass}`}
            >
              {item}
              <button
                type="button"
                className="hover:text-sand-light cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove(item);
                }}
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </span>
          );
        })}
        <input
          ref={inputRef}
          type="text"
          placeholder={selectedItems.length === 0 ? placeholder : ""}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className="bg-transparent text-xs text-forest placeholder-bark/25 outline-none flex-1 min-w-[60px]"
        />
      </div>
    </div>
  );
};
