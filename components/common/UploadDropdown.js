import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";

const UploadDropdown = ({ buttonText, buttonIcon, options = [],poll=false }) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef();

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      className="relative inline-block text-left text-base text-black dark:text-white"
      ref={dropdownRef}
    >
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center text-sm text-liver dark:text-white border border-monsoon px-3 gap-2 rounded-lg py-2 hover:text-[#8A1538] cursor-pointer"
      >
        {buttonIcon && (
          <Image src={buttonIcon} alt={buttonText} width={18} height={18} />
        )}
        <span className="hidden lg:inline">{buttonText}</span>
      </button>

      {open && (
        <div className="absolute z-[9999] mt-1 border py-2 border-gray-100 bg-white dark:bg-black divide-y rounded-lg shadow-sm lg:w-60">
          <ul>
            {options.map((option, index) => (
              <li key={index} onClick={option.onClick}>
                <a
                  href="#"
                  className="flex text-sm items-center gap-2 px-2 py-2 hover:text-[#8A1538]"
                >
                  {option.icon && (
                    <Image
                      alt={option.label}
                      src={option.icon}
                      className="filter invert-0 brightness-100 dark:filter dark:invert dark:brightness-0"
                      width={18}
                      height={18}
                    />
                  )}
                   <span className={`${poll ? "block":"hidden"} lg:block`}>{option.label}</span>
                </a>
               
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default UploadDropdown;
