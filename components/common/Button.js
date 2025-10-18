import React from "react";
import classNames from "classnames";
import Image from "next/image";
import ImageIcon from "@/components/icons/ImageIcon";

const Button = ({
  children,
  onClick,
  type = "button",
  variant = "",
  size = "md",
  disabled = false,
  loading = false,
  icon = null,
  className = "",
}) => {
  const baseStyles =
    "inline-flex min-w-24 gap-2 disabled:cursor-not-allowed items-center cursor-pointer font-normal justify-center rounded-full";

  const sizeStyles = {
    sm: "text-sm px-3 py-1.5",
    md: "text-base px-4 py-2",
    lg: "text-lg px-6 py-3",
  };

  const variantStyles = {
    dark: "bg-berry text-white",
    primary: "bg-cancel text-black",
    secondary: "bg-btnsecondary text-primary",
    danger: "bg-main text-white",
    outline: "border text-berry",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={classNames(
        baseStyles,
        sizeStyles[size],
        variantStyles[variant],
        { "opacity-50 cursor-not-allowed": disabled || loading },
        className
      )}
    >
      {loading ? (
        <span className="animate-spin border-2 border-t-transparent border-red-300 rounded-full w-4 h-4" />
      ) : (
        (icon === "icon" && (
          <span>
            <ImageIcon color="#ffffff" />
          </span>
        )) ||
        (icon && (
          <span>
            <Image src={icon} alt="image" width={16} height={16} className={icon && "brightness-0 invert"} />
          </span>
        ))
      )}
      {children}
    </button>
  );
};

export default Button;
