import React from "react";
import { ChevronRight, ChevronLeft, Check } from "lucide-react";

interface TransferListProps {
  initialLeft?: string[];
  initialRight?: string[];
  onChange?: (left: string[], right: string[]) => void;
  onTransferMessage?: (message: string) => void;
}

export const TransferList: React.FC<TransferListProps> = ({
  initialLeft = ["Linen", "Hemp", "Tencel", "Recycled Wool"],
  initialRight = ["Organic Cotton", "European Flax"],
  onChange,
  onTransferMessage,
}) => {
  const [leftItems, setLeftItems] = React.useState<string[]>(initialLeft);
  const [rightItems, setRightItems] = React.useState<string[]>(initialRight);

  const [leftChecked, setLeftChecked] = React.useState<string[]>([]);
  const [rightChecked, setRightChecked] = React.useState<string[]>([]);

  const handleToggleLeft = (item: string) => {
    setLeftChecked((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleToggleRight = (item: string) => {
    setRightChecked((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const transferToRight = () => {
    if (leftChecked.length === 0) return;
    const newLeft = leftItems.filter((i) => !leftChecked.includes(i));
    const newRight = [...rightItems, ...leftChecked];

    setLeftItems(newLeft);
    setRightItems(newRight);
    setLeftChecked([]);

    if (onTransferMessage) {
      onTransferMessage(`Moved ${leftChecked.length} item(s) →`);
    }
    if (onChange) {
      onChange(newLeft, newRight);
    }
  };

  const transferToLeft = () => {
    if (rightChecked.length === 0) return;
    const newRight = rightItems.filter((i) => !rightChecked.includes(i));
    const newLeft = [...leftItems, ...rightChecked];

    setRightItems(newRight);
    setLeftItems(newLeft);
    setRightChecked([]);

    if (onTransferMessage) {
      onTransferMessage(`← Moved ${rightChecked.length} item(s)`);
    }
    if (onChange) {
      onChange(newLeft, newRight);
    }
  };

  return (
    <div className="bg-cream border border-sand/12 rounded-xl p-5 select-none">
      <div className="flex flex-col sm:flex-row items-stretch gap-3">
        {/* Left Side */}
        <div className="flex-1 border border-sand/15 rounded-lg overflow-hidden">
          <div className="px-3 py-2 border-b border-sand/10 bg-ivory/50">
            <span className="text-[10px] uppercase tracking-[.15em] text-bark/40 font-medium">
              Available ({leftItems.length})
            </span>
          </div>
          <div className="p-1.5 space-y-0.5 max-h-40 overflow-y-auto">
            {leftItems.map((item) => (
              <label
                key={item}
                className="flex items-center gap-2 px-2.5 py-2 rounded-lg cursor-pointer hover:bg-olive/6 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={leftChecked.includes(item)}
                  onChange={() => handleToggleLeft(item)}
                  className="sr-only"
                />
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                    leftChecked.includes(item)
                      ? "border-forest bg-forest"
                      : "border-sand/30 bg-white"
                  }`}
                >
                  <Check
                    className={`w-2.5 h-2.5 text-cream transition-opacity ${
                      leftChecked.includes(item) ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </div>
                <span
                  className={`text-sm ${
                    leftChecked.includes(item) ? "text-forest font-medium" : "text-bark/70"
                  }`}
                >
                  {item}
                </span>
              </label>
            ))}
            {leftItems.length === 0 && (
              <div className="px-3 py-4 text-xs text-bark/30 text-center">Empty</div>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-row sm:flex-col items-center justify-center gap-1.5 py-2">
          <button
            type="button"
            onClick={transferToRight}
            disabled={leftChecked.length === 0}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              leftChecked.length > 0
                ? "bg-forest text-cream hover:bg-forest-dark"
                : "bg-ivory-dark text-bark/20 cursor-not-allowed"
            }`}
            title="Move right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={transferToLeft}
            disabled={rightChecked.length === 0}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              rightChecked.length > 0
                ? "bg-forest text-cream hover:bg-forest-dark"
                : "bg-ivory-dark text-bark/20 cursor-not-allowed"
            }`}
            title="Move left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Right Side */}
        <div className="flex-1 border border-sand/15 rounded-lg overflow-hidden">
          <div className="px-3 py-2 border-b border-sand/10 bg-ivory/50">
            <span className="text-[10px] uppercase tracking-[.15em] text-bark/40 font-medium">
              Selected ({rightItems.length})
            </span>
          </div>
          <div className="p-1.5 space-y-0.5 max-h-40 overflow-y-auto">
            {rightItems.map((item) => (
              <label
                key={item}
                className="flex items-center gap-2 px-2.5 py-2 rounded-lg cursor-pointer hover:bg-olive/6 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={rightChecked.includes(item)}
                  onChange={() => handleToggleRight(item)}
                  className="sr-only"
                />
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                    rightChecked.includes(item)
                      ? "border-forest bg-forest"
                      : "border-sand/30 bg-white"
                  }`}
                >
                  <Check
                    className={`w-2.5 h-2.5 text-cream transition-opacity ${
                      rightChecked.includes(item) ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </div>
                <span
                  className={`text-sm ${
                    rightChecked.includes(item) ? "text-forest font-medium" : "text-bark/70"
                  }`}
                >
                  {item}
                </span>
              </label>
            ))}
            {rightItems.length === 0 && (
              <div className="px-3 py-4 text-xs text-bark/30 text-center">Empty</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
