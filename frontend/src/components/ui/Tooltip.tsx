import { useState, ReactNode } from "react";
import { COLORS, TOOLTIP_CONFIG } from "@constants";

interface TooltipProps {
  content: string | ReactNode;
  children: ReactNode;
  position?: "top" | "bottom" | "left" | "right";
  delay?: number;
  interactive?: boolean;
  className?: string;
}

export const Tooltip = ({
  content,
  children,
  position = "bottom",
  delay = TOOLTIP_CONFIG.DELAY,
  interactive = false,
  className = "",
}: TooltipProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    const id = setTimeout(() => {
      setIsVisible(true);
    }, delay);
    setTimeoutId(id);
  };

  const handleMouseLeave = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    setIsVisible(false);
  };

  const positionClasses = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2",
  };

  const tooltipBg = COLORS.UI.TOOLTIP_BG;
  const arrowStyles = {
    top: {
      bottom: "-0.95em",
      left: "50%",
      transform: "translateX(-50%)",
      borderWidth: "1em 1em 0 1em",
      borderColor: `${tooltipBg} transparent transparent transparent`,
    },
    bottom: {
      top: "-0.95em",
      left: "50%",
      transform: "translateX(-50%)",
      borderWidth: "0 1em 1em 1em",
      borderColor: `transparent transparent ${tooltipBg} transparent`,
    },
    left: {
      right: "-0.95em",
      top: "50%",
      transform: "translateY(-50%)",
      borderWidth: "1em 0 1em 1em",
      borderColor: `transparent transparent transparent ${tooltipBg}`,
    },
    right: {
      left: "-0.95em",
      top: "50%",
      transform: "translateY(-50%)",
      borderWidth: "1em 1em 1em 0",
      borderColor: `transparent ${tooltipBg} transparent transparent`,
    },
  };

  return (
    <div
      className={`relative inline-block ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      {isVisible && (
        <div
          className={`absolute z-[9999] ${positionClasses[position]} ${interactive ? "pointer-events-auto" : "pointer-events-none"}`}
          onMouseEnter={interactive ? handleMouseEnter : undefined}
          onMouseLeave={interactive ? handleMouseLeave : undefined}
        >
          <div
            className="relative whitespace-nowrap rounded px-2.5 py-1.5 text-[0.725rem] font-medium text-white shadow-lg"
            style={{
              backgroundColor: COLORS.UI.TOOLTIP_BG,
              maxWidth: `${TOOLTIP_CONFIG.MAX_WIDTH}px`,
            }}
          >
            {content}
            <div
              className="pointer-events-none absolute h-0 w-0 border-solid"
              style={arrowStyles[position]}
            />
          </div>
        </div>
      )}
    </div>
  );
};
