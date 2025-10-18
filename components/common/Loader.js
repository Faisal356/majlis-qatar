const Loader = ({
  children,
  className = "",
  spinnerSize = "h-6 w-6",
  spinnerColor = "border-white dark:border-black",
  rounded = "rounded-full",
  size=""
}) => {

  return (
    <div className={`flex justify-around items-center mx-auto ${size && "absolute left-[60%] top-[50%] transform translate-[-50%,-50%]"}`}>
    <div
      className={`${spinnerSize} border-2 border-dotted ${spinnerColor} border-t-transparent ${rounded} animate-spin`}
    >
      {children}
    </div>
    </div>
  );
};

export default Loader;
