const HRLine = ({ height = "h-px", my = "my-1.5" }) => {
    return (
        <hr className={`${height}  bg-[#EEEEEE] dark:bg-dark-half-secondary border-0 ${my}`} />
    );
};

export default HRLine;
