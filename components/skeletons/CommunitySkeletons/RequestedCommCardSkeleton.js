// components/RequestedCommCardSkeleton.jsx
import React from "react";

export default function RequestedCommCardSkeleton() {
    return (
        <>
            {Array.from({ length: 8 }).map((_, i) => (
                <article
                    key={i}
                    className="flex items-center justify-between bg-white dark:bg-dark-card-secondary p-4 rounded-2xl shadow-sm border border-gray-200 dark:border-dark-card-primary mb-3 animate-pulse"
                >
                    {/* Left side */}
                    <div className="flex items-center gap-3">
                        {/* Circle for logo */}
                        <div className="h-12 w-12 bg-gray-300 dark:bg-gray-700 rounded-full"></div>

                        {/* Text placeholders */}
                        <div className="space-y-2">
                            <div className="h-4 w-40 bg-gray-300 dark:bg-gray-700 rounded"></div>
                            <div className="h-3 w-20 bg-gray-300 dark:bg-gray-700 rounded"></div>
                        </div>
                    </div>

                    {/* Right side - buttons */}
                    <div className="flex flex-col lg:flex-row gap-2">
                        <div className="h-8 w-20 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
                        <div className="h-8 w-20 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
                    </div>
                </article>
            ))}
        </>
    );
}
