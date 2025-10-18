const SimpleInputField = ({
                              id,
                              required = false,
                              type = "text",
                              value,
                              onChange,
                              placeholder = "",
                              txtColor = "text-black",
                              borderRadius = "rounded",
                              className = "",
                              bg = 'bg-amour',
                              h = 'h-9'
                          }) => {
    const handleChange = (e) => {
        const {value} = e.target;
        onChange((prev) => ({
            ...prev,
            [id]: value,
        }));
    };

    return (
        <div className={`flex flex-col ${className}`}>
            <input
                id={id}
                type={type}
                value={value}
                onChange={handleChange}
                placeholder={placeholder}
                className={`px-3 py-2 ${bg} ${h} ${txtColor} ${borderRadius} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                required={required}
            />
        </div>
    );
}
export default SimpleInputField
