import React, { createContext, useContext, useState } from "react";
import { ChevronDown } from "lucide-react";

// Types
export interface AccordionItemType {
  id: string;
  title: string;
  content: React.ReactNode;
}

interface AccordionProps {
  items?: AccordionItemType[];
  type?: "single" | "multiple";
  allowMultiple?: boolean;
  className?: string;
  children?: React.ReactNode;
}

// Main Context
interface AccordionContextProps {
  openIds: string[];
  handleToggle: (id: string) => void;
}
const AccordionContext = createContext<AccordionContextProps | undefined>(undefined);

export const Accordion: React.FC<AccordionProps> = ({
  items,
  type = "single",
  allowMultiple = false,
  className = "",
  children,
}) => {
  const [openIds, setOpenIds] = useState<string[]>([]);

  const handleToggle = (id: string) => {
    const isMultiple = type === "multiple" || allowMultiple;
    if (isMultiple) {
      setOpenIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    } else {
      setOpenIds((prev) => (prev.includes(id) ? [] : [id]));
    }
  };

  // If prop items is provided, render array list style
  if (items && items.length > 0) {
    return (
      <div className={`bg-cream border border-sand/12 rounded-xl overflow-hidden divide-y divide-sand/10 ${className}`}>
        {items.map((item) => {
          const isOpen = openIds.includes(item.id);
          return (
            <div key={item.id} className="w-full">
              <button
                type="button"
                onClick={() => handleToggle(item.id)}
                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-ivory/50 transition-colors cursor-pointer select-none"
              >
                <span className="text-sm font-medium text-forest">{item.title}</span>
                <ChevronDown
                  className={`w-4 h-4 text-bark/30 flex-shrink-0 transition-transform duration-300 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              <div
                className={`transition-all duration-300 ease-in-out overflow-hidden`}
                style={{
                  maxHeight: isOpen ? "500px" : "0",
                  opacity: isOpen ? 1 : 0,
                }}
              >
                <div className="px-5 pb-4 text-sm text-bark/60 leading-relaxed">
                  {item.content}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // Otherwise, render compound children context
  return (
    <AccordionContext.Provider value={{ openIds, handleToggle }}>
      <div className={className}>{children}</div>
    </AccordionContext.Provider>
  );
};

// Item Context
const AccordionItemContext = createContext<string | undefined>(undefined);

interface AccordionItemProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

export const AccordionItem: React.FC<AccordionItemProps> = ({
  value,
  children,
  className = "",
}) => {
  return (
    <AccordionItemContext.Provider value={value}>
      <div className={`bg-cream border border-sand/12 rounded-xl overflow-hidden shadow-xs ${className}`}>
        {children}
      </div>
    </AccordionItemContext.Provider>
  );
};

// Trigger Button
interface AccordionTriggerProps {
  children: React.ReactNode;
  className?: string;
}

export const AccordionTrigger: React.FC<AccordionTriggerProps> = ({
  children,
  className = "",
}) => {
  const accCtx = useContext(AccordionContext);
  const itemValue = useContext(AccordionItemContext);

  if (!accCtx || !itemValue) {
    throw new Error("AccordionTrigger must be used inside Accordion and AccordionItem");
  }

  const { openIds, handleToggle } = accCtx;
  const isOpen = openIds.includes(itemValue);

  return (
    <button
      type="button"
      onClick={() => handleToggle(itemValue)}
      className={`w-full flex items-center justify-between px-5 py-4 text-left hover:bg-ivory/30 transition-colors cursor-pointer select-none ${className}`}
    >
      <span>{children}</span>
      <ChevronDown
        className={`w-4 h-4 text-bark/30 flex-shrink-0 transition-transform duration-300 ${
          isOpen ? "rotate-180" : ""
        }`}
      />
    </button>
  );
};

// Content Container
interface AccordionContentProps {
  children: React.ReactNode;
  className?: string;
}

export const AccordionContent: React.FC<AccordionContentProps> = ({
  children,
  className = "",
}) => {
  const accCtx = useContext(AccordionContext);
  const itemValue = useContext(AccordionItemContext);

  if (!accCtx || !itemValue) {
    throw new Error("AccordionContent must be used inside Accordion and AccordionItem");
  }

  const { openIds } = accCtx;
  const isOpen = openIds.includes(itemValue);

  return (
    <div
      className={`transition-all duration-300 ease-in-out overflow-hidden`}
      style={{
        maxHeight: isOpen ? "1200px" : "0",
        opacity: isOpen ? 1 : 0,
      }}
    >
      <div className={`px-5 pb-5 text-sm text-bark/60 leading-relaxed border-t border-sand/5 ${className}`}>
        {children}
      </div>
    </div>
  );
};
