"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ZoomIn, ZoomOut, ChevronLeft, ChevronRight } from "lucide-react";

const Lightbox = ({ images, activeIndex, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(activeIndex);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setCurrentIndex(activeIndex);
  }, [activeIndex]);

  const handleKey = (e) => {
    if (e.key === "Escape") return onClose();
    if (e.key === "ArrowRight") return handleNext();
    if (e.key === "ArrowLeft") return handlePrev();
  };

  useEffect(() => {
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  });

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
    setZoom(1);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    setZoom(1);
  };

  return (
    <AnimatePresence>
      {currentIndex !== null && (
        <motion.div
          className="fixed inset-0 z-[9999999] bg-black bg-opacity-90 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Controls */}
          <div className="absolute top-4 right-4 z-50 flex gap-2">
            <button
              className="bg-white dark:bg-black dark:border-gray-400 border p-2 rounded-full shadow"
              onClick={onClose}
              title="Close"
            >
              <X />
            </button>
            <button
              className="bg-white dark:bg-black dark:border-gray-400 border p-2 rounded-full shadow"
              onClick={() => setZoom((z) => Math.min(z + 0.25, 3))}
              title="Zoom In"
            >
              <ZoomIn />
            </button>
            <button
              className="bg-white dark:bg-black dark:border-gray-400 border p-2 rounded-full shadow"
              onClick={() => setZoom((z) => Math.max(z - 0.25, 1))}
              title="Zoom Out"
            >
              <ZoomOut />
            </button>
          </div>

          {/* Navigation */}
          <button
            className="absolute dark:bg-black dark:border-gray-400 border left-4 top-1/2 -translate-y-1/2 bg-white p-2 rounded-full shadow z-50"
            onClick={handlePrev}
            title="Previous"
          >
            <ChevronLeft />
          </button>
          <button
            className="absolute dark:bg-black dark:border-gray-400 border right-4 top-1/2 -translate-y-1/2 bg-white p-2 rounded-full shadow z-50"
            onClick={handleNext}
            title="Next"
          >
            <ChevronRight />
          </button>

          {/* Image */}
          <motion.img
            src={images[currentIndex]}
            alt="Lightbox"
            className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-lg"
            style={{ transform: `scale(${zoom})` }}
            initial={{ opacity: 0.6, scale: 0.95 }}
            animate={{ opacity: 1, scale: zoom }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Lightbox;
