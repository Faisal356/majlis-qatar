"use client"
// hooks/useInfiniteScroll.ts
import { useEffect, useRef } from "react";

export function useInfiniteScroll({
  hasMore,
  isLoading,
  onLoadMore,
}) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current || isLoading || !hasMore) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          onLoadMore();
        }
      },
      { threshold: 1.0 }
    );

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [hasMore, isLoading, onLoadMore]);

  return ref;
}
