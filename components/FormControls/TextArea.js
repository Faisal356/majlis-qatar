import React from "react";

const TextArea = ({
  id = "input",
  label = "Type inside me",
  required = false,
  value = "",
  onChange,
  placeholder = " ",
  error = false,
  rows = 4,
  txtColor = "text-black",
  bg = "bg-rock dark:bg-dark-input",
}) => {
  return (
    <div className="relative w-full">
      <textarea
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className={`pt-4 rounded-2xl ${bg} h-[200px] w-full ${txtColor}  resize-none px-4 ${
          error
            ? "ring-red-500"
            : ""
        } focus:outline-none `}
      />
      <label
        htmlFor={id}
        className={`absolute rtl:right-3 ltr:left-3 bg-transparent rounded text-sm px-1 
    ${value ? "hidden" : "top-2.5 text-gray-400 dark:text-white"}`}
      >
        {label}
        {/* {required && <span className="text-red-500 ml-0.5">*</span>} */}
      </label>
    </div>
  );
};

export default TextArea;
