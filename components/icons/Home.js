"use client";
import { usePathname } from "next/navigation";

const Home = () => {
  const pathname = usePathname();
  const isActive = pathname?.split("?")[0].replace(/\/+$/, "") === "/en";

  return (
    <div className="group">
      <svg
       className={`transition-all duration-200 ${
        isActive ? "fill-black dark:fill-white" : "fill-[#777] dark:fill-[#999]"
      }`}
        width="20"
        height="20"
        viewBox="0 0 18 16"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill="currentColor"
          d="M16.6777 8.24134L8.70271 1.59302L0.727737 8.24134L0 7.36802L8.70271 0.113281L17.4054 7.36806L16.6777 8.24134ZM14.828 15.3248H10.2189V9.76053H7.18656V15.3248H2.57747V5.72001H3.71459V14.1877H6.04946V8.62346H11.356V14.1877H13.6909V5.72001H14.828L14.828 15.3248Z"
        />
      </svg>
    </div>
  );
};

export default Home;
