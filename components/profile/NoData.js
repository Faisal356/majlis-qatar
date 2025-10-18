import React from "react";
import NoDataFound from "../../public/images/NotFound.png";
import Image from "next/image";

const NoData = ({
  image,
  title = "",
  message = "",
}) => {
  return (
    <div className="flex flex-col h-full items-center justify-center text-center p-6 w-full max-w-md mx-auto">
      <div className="w-32 h-32 flex items-center justify-center rounded-full bg-pink-50 dark:bg-dark-active-secondary">
        <Image
          src={NoDataFound}
          alt="Empty state"
          className="w-14 h-14 object-contain"
          width="14"
          height="14"
        />
      </div>
      <h2 className="text-lg font-semibold mt-4">{title}</h2>
      <p className="text-gray-500 dark:text-[#B7CAC4] text-sm mt-2">{message}</p>
    </div>
  );
};

export default NoData;
