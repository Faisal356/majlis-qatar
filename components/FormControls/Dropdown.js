"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Dropdown({ label, options, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const dropdownRef = useRef(null);

  const selected = options.find((o) => o.value === value);

  const handleSelect = (val) => {
    onChange(val);
    setOpen(false);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (e) => {
    if (!open) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % options.length);
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + options.length) % options.length);
    }
    if (e.key === "Enter" && highlightedIndex >= 0) {
      e.preventDefault();
      handleSelect(options[highlightedIndex].value);
    }
    if (e.key === "Escape") {
      setOpen(false);
      setHighlightedIndex(-1);
    }
  };

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      className="relative inline-block w-full sm:w-56 z-[99]"
      ref={dropdownRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      {/* Selected item */}
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center justify-between w-full border border-gray-300 dark:border-dark-card-secondary bg-white dark:bg-dark-primary rounded-lg px-3 py-2 cursor-pointer hover:shadow-lg focus:ring-2 focus:ring-berry focus:outline-none transition-shadow duration-200"
      >
        {selected ? (
          <span className="flex items-center gap-2">
            {selected.icon}
            {selected.label}
          </span>
        ) : (
          <span className="text-gray-400 dark:text-gray-300">{label}</span>
        )}
        <ChevronDown
          className="h-4 w-4 text-gray-500 dark:text-white transition-transform duration-200"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
        />
      </button>

      {/* Dropdown list */}
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="lg:absolute z-50 relative mt-1 w-full bg-white dark:bg-dark-primary border border-gray-200 dark:border-dark-card-secondary rounded-lg shadow-xl"
          >
            {/* Gradient shadow at top */}
            <div className="sticky top-0 h-4 bg-gradient-to-b from-white dark:from-dark-primary pointer-events-none"></div>

            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isHighlighted = highlightedIndex === idx;

              return (
                <motion.li
                  key={opt.value}
                  onClick={() => handleSelect(opt.value)}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  whileHover={{ scale: 1.03 }}
                  className={`flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors duration-150
                    ${isSelected ? "bg-gray-50 dark:bg-dark-active-primary font-semibold" : ""}
                    ${isHighlighted ? "bg-gray-100 dark:bg-dark-active-primary" : ""}
                    hover:bg-gray-200 dark:hover:bg-dark-card-secondary`}
                >
                  {opt.icon}
                  {opt.label}
                </motion.li>
              );
            })}

            {/* Gradient shadow at bottom */}
            <div className="sticky bottom-0 h-4 bg-gradient-to-t from-white dark:from-dark-primary pointer-events-none"></div>
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
