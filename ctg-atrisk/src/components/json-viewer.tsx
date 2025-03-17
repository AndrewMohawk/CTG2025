"use client";

import { useState } from "react";

interface JsonViewerProps {
  data: any;
  title?: string;
}

export function JsonViewer({ data, title = "JSON Data" }: JsonViewerProps) {
  const [isVisible, setIsVisible] = useState(false);

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  return (
    <div className="my-4">
      <button
        onClick={toggleVisibility}
        className="px-3 py-1 bg-gray-700 text-white text-sm rounded hover:bg-gray-600 transition-colors"
      >
        {isVisible ? "Hide" : "Show"} {title}
      </button>

      {isVisible && (
        <div className="mt-2 overflow-auto max-h-[500px] p-4 bg-gray-800 text-gray-200 rounded-md">
          <pre className="text-xs leading-relaxed whitespace-pre-wrap break-words">
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
} 