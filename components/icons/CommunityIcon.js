"use client";
import { usePathname } from "next/navigation";

const CommunityIcon = () => {
  const pathname = usePathname();
  const isActive = pathname?.split("?")[0].replace(/\/+$/, "") === "/en/community";

  return (
    <div className="group">
      <svg
        width="12"
        height="11"
        viewBox="0 0 12 11"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`transition-all duration-200 ${
        isActive ? "fill-black dark:fill-white" : "fill-[#777] dark:fill-[#999]"
      }`}
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M3.93708 1.68552H11.8263V0.370764H3.93705L3.93708 1.68552ZM-0.0064875 3.00028H2.623V0.370117H-0.0064875V3.00028ZM3.93708 4.31501H11.8263V3.00028H3.93705L3.93708 4.31501ZM9.19609 9.57402H11.8263V6.94385H9.19609V9.57402ZM-0.0078125 8.25926H7.88068V6.94385H-0.0078125V8.25926ZM-0.0064875 10.8888H7.88201V9.57399H-0.0064875V10.8888Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
};

export default CommunityIcon;
