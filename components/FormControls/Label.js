import React from "react";

const Label = ({label = '', required = false, className = ''}) => {
    return (
        <label>
            {label}
            {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
    )
}
export default Label;