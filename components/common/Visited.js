import PlusBlack from "@/components/icons/PlusBlack";
import { useTranslations } from "next-intl";
import UserAvatar from "@/public/images/user-avatar.png";
import Image from "next/image";
const Visited = ({ viewCount, visitors }) => {
  const t = useTranslations();
  return (
    <div className="flex items-center space-x-1">
      <div className="flex -space-x-3 sm:-space-x-5 relative">
        {visitors?.length > 0 &&
          visitors?.slice(0,3).map((item, i) => (
            <div className="relative group">
              {item?.profile_picture ? (
                <Image
                  src={
                    item?.profile_picture.startsWith("https")
                      ? item?.profile_picture
                      : `${process.env.NEXT_PUBLIC_BASE_URL}${
                          item?.profile_picture.startsWith("/") ? "" : "/"
                        }${item?.profile_picture}`
                  }
                  alt="Community"
                  className="w-6 h-6 sm:w-8 sm:h-8 rounded-full object-cover  transition-transform duration-300 ease-in-out transform group-hover:scale-110"
                />
              ) : (
                <Image
                  src={UserAvatar}
                  alt="Avatar"
                  className="w-6 h-6 sm:w-8 sm:h-8 rounded-full object-cover"
                />
              )}
              <div className="absolute top-0 z-40 left-0 w-8 h-8 rounded-full hidden group-hover:block">
                {item?.profile_picture ? (
                  <Image
                    src={
                      item?.profile_picture.startsWith("https")
                        ? item?.profile_picture
                        : `${process.env.NEXT_PUBLIC_BASE_URL}${
                            item?.profile_picture.startsWith("/") ? "" : "/"
                          }${item?.profile_picture}`
                    }
                    alt="Community"
                    className="w-6 h-6 sm:w-8 sm:h-8 rounded-full object-cover  transition-transform duration-300 ease-in-out transform group-hover:scale-110"
                  />
                ) : (
                  <Image
                    src={UserAvatar}
                    alt="Avatar"
                    className="w-6 h-6 sm:w-8 sm:h-8 rounded-full object-cover"
                  />
                )}
              </div>
            </div>
          ))}
      </div>

      <span className="text-sm ml-1 text-[#7f7f7f] dark:text-white flex items-center gap-1">
        <PlusBlack size={12} />
        <span className="text-black dark:text-white text-xs">{viewCount || 0}</span>
        <span className="hidden sm:block">{t("Main.VisitedThis")}</span>
      </span>
    </div>
  );
};

export default Visited;
