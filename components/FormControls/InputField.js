import React from "react";

const InputField = ({
  id = "input",
  label = "",
  required = false,
  value = "",
  onChange,
  type = "text",
  placeholder = "",
  error = false,
  h = "h-11",
  borderRadius = "rounded-full",
  txtColor = "text-black dark:text-white",
  bg = "bg-rock dark:bg-dark-input",
}) => {
  return (
    <div className="relative w-full">
      <input
        type={type}
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`peer w-full px-4 ${h} ${borderRadius} ${bg} ${txtColor}
          ${error ? "ring-red-500" : ""}
          focus:outline-none`}
      />
      <label
        htmlFor={id}
        className={`
          absolute px-1 text-[14px]
          ${value ? "hidden" : "top-2.5 text-gray-400 dark:text-white"}
          ltr:left-3 rtl:right-3 rounded
        `}
      >
        {label}
        {/* {required && <span className="text-red-500 ml-0.5">*</span>} */}
      </label>
    </div>
  );
};

export default InputField;
