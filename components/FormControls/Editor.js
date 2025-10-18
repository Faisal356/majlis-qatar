import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Bold, Italic, Type, Quote, Link, 
  List, ListOrdered, AlignLeft, AlignCenter, AlignRight 
} from 'lucide-react';

// ✅ Responsive Rich Text Editor
const RichTextEditor = ({ 
  value = '', 
  onChange, 
  label = "Body",
  placeholder = "Body",
  className = "",
  ...props 
}) => {
  const editorRef = useRef(null);
  const [fontSize, setFontSize] = useState(14);
  const [isEditorFocused, setIsEditorFocused] = useState(false);

  // Handle content changes
  const handleContentChange = useCallback(() => {
    if (editorRef.current && onChange) {
      const content = editorRef.current.innerHTML;
      const textContent = editorRef.current.textContent || editorRef.current.innerText || '';

      onChange({
        target: {
          value: textContent,
          innerHTML: content
        }
      });
    }
  }, [onChange]);

  // Format text
  const handleFormat = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    handleContentChange();
  };

  // Special formatting
  const handleSpecialFormat = (type) => {
    switch (type) {
      case 'link':
        const url = prompt('Enter URL:');
        if (url) handleFormat('createLink', url);
        break;
      case 'heading':
        handleFormat('formatBlock', 'h3');
        break;
      default:
        break;
    }
  };

  // Sync external value
  useEffect(() => {
    if (editorRef.current && !isEditorFocused) {
      const currentText = editorRef.current.textContent || '';
      if (currentText !== value) {
        editorRef.current.innerHTML = value;
      }
    }
  }, [value, isEditorFocused]);

  return (
    <div className={`w-full ${className}`}>
      <div className="bg-white h-auto dark:bg-dark-input rounded-2xl shadow-lg border border-gray-200 dark:border-[#000000] flex flex-col">
        {/* Editor Content Area */}
        <div className="min-h-[10rem] sm:min-h-[12rem] md:min-h-[14rem] p-3 sm:p-4 md:p-6 relative flex-1 overflow-auto">
          <div 
            ref={editorRef}
            className="w-full min-h-full outline-none text-gray-800 dark:text-gray-200 leading-relaxed break-words"
            contentEditable
            suppressContentEditableWarning={true}
            style={{ fontSize: `${fontSize}px` }}
            onInput={handleContentChange}
            onFocus={() => setIsEditorFocused(true)}
            onBlur={() => {
              setIsEditorFocused(false);
              handleContentChange();
            }}
            onKeyUp={handleContentChange}
            data-placeholder={placeholder}
            {...props}
          />
          
          {/* Placeholder */}
          {!value && (
            <div className="absolute top-3 ltr:left-3 rtl:right-4 px-1 text-gray-400 dark:text-white pointer-events-none text-sm sm:text-base">
              {placeholder}
            </div>
          )}
        </div>

        {/* Toolbar */}
        <div className="border-t border-gray-200 dark:border-black px-2 sm:px-3 md:px-4 py-2 sm:py-3 bg-gray-50 dark:bg-dark-card-primary overflow-x-auto">
          <div className="flex items-center flex-wrap gap-1 sm:gap-2">
            {/* Font Size Dropdown */}
            <div className="relative">
              <select 
                value={fontSize} 
                onChange={(e) => setFontSize(parseInt(e.target.value))}
                className="appearance-none bg-transparent border border-gray-300 dark:border-gray-600 rounded-md text-gray-600 dark:text-gray-400 pr-6 pl-2 py-1 text-xs sm:text-sm cursor-pointer focus:outline-none"
              >
                <option value={12}>12</option>
                <option value={14}>14</option>
                <option value={16}>16</option>
                <option value={18}>18</option>
                <option value={20}>20</option>
                <option value={24}>24</option>
              </select>
              <div className="absolute right-1 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            <div className="w-px h-5 bg-gray-300 mx-2 hidden sm:block"></div>

            {/* Formatting Buttons */}
            <ToolbarButton icon={<Bold size={16} />} onClick={() => handleFormat('bold')} title="Bold" />
            <ToolbarButton icon={<Italic size={16} />} onClick={() => handleFormat('italic')} title="Italic" />
            <ToolbarButton icon={<Type size={16} />} onClick={() => handleSpecialFormat('heading')} title="Heading" />
            <ToolbarButton label="H" onClick={() => handleFormat('formatBlock', 'h2')} title="Large Heading" />
            <ToolbarButton icon={<Quote size={16} />} onClick={() => handleFormat('formatBlock', 'blockquote')} title="Quote" />
            <ToolbarButton icon={<Link size={16} />} onClick={() => handleSpecialFormat('link')} title="Link" />
            <ToolbarButton icon={<List size={16} />} onClick={() => handleFormat('insertUnorderedList')} title="Bullet List" />
            <ToolbarButton icon={<ListOrdered size={16} />} onClick={() => handleFormat('insertOrderedList')} title="Numbered List" />
            <ToolbarButton icon={<AlignLeft size={16} />} onClick={() => handleFormat('justifyLeft')} title="Align Left" />
            <ToolbarButton icon={<AlignCenter size={16} />} onClick={() => handleFormat('justifyCenter')} title="Align Center" />
            <ToolbarButton icon={<AlignRight size={16} />} onClick={() => handleFormat('justifyRight')} title="Align Right" />
          </div>
        </div>
      </div>
    </div>
  );
};

// ✅ Reusable toolbar button
const ToolbarButton = ({ icon, label, onClick, title }) => (
  <button
    onClick={onClick}
    className="p-1.5 sm:p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded transition-colors text-xs sm:text-sm"
    title={title}
    type="button"
  >
    {icon || label}
  </button>
);

export default RichTextEditor;
