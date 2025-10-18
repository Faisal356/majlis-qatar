import React, { useEffect, useCallback, useState } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import Image from "next/image";

const maxWidthMap = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-xl",
  "2xl": "sm:max-w-2xl",
  "3xl": "sm:max-w-3xl",
  "4xl": "sm:max-w-4xl",
  "5xl": "sm:max-w-5xl",
  "6xl": "sm:max-w-6xl",
  "7xl": "sm:max-w-7xl",
};

const Modal = ({
  show,
  closeable = true,
  maxWidth = "2xl",
  radius = "rounded-3xl",
  onClose,
  children,
  modalTitle,
}) => {
  const [visible, setVisible] = useState(show);

  const close = useCallback(() => {
    if (closeable && onClose) {
      onClose();
    }
  }, [closeable, onClose]);

  const closeOnEscape = useCallback(
    (e) => {
      if (e.key === "Escape" && show) {
        close();
      }
    },
    [show, close]
  );

  // ✅ Always run hooks
  useEffect(() => {
    if (show) {
      setVisible(true);
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", closeOnEscape);
    } else {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
      // Delay hiding until fade-out finishes
      const timeout = setTimeout(() => setVisible(false), 200);
      return () => clearTimeout(timeout);
    }

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [show, closeOnEscape]);

  if (!visible) return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[999999] flex items-center justify-center p-6 sm:px-0 min-h-screen transition-opacity duration-200 ${
        show ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className="fixed inset-0 bg-gray-500 opacity-75"
        onClick={close}
      />
      <div
        className={`relative transform overflow-hidden ${radius} bg-white dark:bg-dark-card-secondary max-h-[100%] overflow-y-auto shadow-xl transition-all duration-200 sm:w-full ${maxWidthMap[maxWidth]} ${
          show ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        <div className="px-4 pt-4 text-white dark:text-white flex justify-between items-center">
          <div>{modalTitle}</div>
          {closeable && (
            <button
              onClick={close}
              className="focus:outline-none cursor-pointer absolute z-50 top-3 rtl:left-3 ltr:right-3"
              aria-label="Close"
            >
              <Image
                src="/images/circularCross.svg"
                alt="cross"
                width={32}
                height={32}
              />
            </button>
          )}
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
};

Modal.propTypes = {
  show: PropTypes.bool.isRequired,
  closeable: PropTypes.bool,
  maxWidth: PropTypes.oneOf([
    "sm",
    "md",
    "lg",
    "xl",
    "2xl",
    "3xl",
    "4xl",
    "5xl",
    "6xl",
    "7xl",
  ]),
  onClose: PropTypes.func,
  modalTitle: PropTypes.node,
  children: PropTypes.node,
};

export default Modal;
