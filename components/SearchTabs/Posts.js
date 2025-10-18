import Image from "next/image";
import FancyVideoPlayer from "../posts/FancyVideoPlayer";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { formatCompactNumber } from "@/lib/utils";

const Posts = ({ posts }) => {
  // Safely generate media URLs
  const t = useTranslations();
  const locale = useLocale();
  const getMediaUrl = (url, base = process.env.NEXT_PUBLIC_POST_BASE_URL) =>
    url?.startsWith("https")
      ? url
      : `${base}${url?.startsWith("/") ? "" : "/"}${url}`;

  return (
    <div className="space-y-4">
      {posts?.map((item, pageIndex) => (
        <Link
          href={`/post/${item?.id}`}
          key={`${pageIndex}`}
          className="flex justify-between items-start p-4 hover:bg-wisp dark:bg-dark-card-secondary hover:dark:bg-dark-card-primary"
        >
          <div className="flex-1 pr-10">
            <h2 className="text-sm font-normal text-black dark:text-white">
              {item?.title ?? "Untitled"}
            </h2>
            {item?.text && (
              <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">{item?.text}</p>
            )}
            <div className="text-[10px] text-gray-500 mt-2">
              {formatCompactNumber(item?.likeCount,locale) ?? 0} {t("Main.Upvotes")}  {formatCompactNumber(item?.commentCount,locale)?? 0}{" "}
              {t("Main.Comments")}
            </div>
          </div>

          {item?.contentType === "image_text" && item?.images[0] && (
            <Image
              src={getMediaUrl(item.images[0])}
              alt="Post visual"
              width={108}
              height={75}
              className="w-24 h-24 object-cover rounded-md"
            />
          )}
          {/* Video */}
          {item?.contentType === "video" && item?.video && (
                <div className="w-[93px] h-[93px] relative rounded-lg overflow-hidden shrink-0">
            <video
              src={getMediaUrl(item?.video)}
              controls={false}
              muted
              className="w-full h-full object-cover rounded-md"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 200 200"
                className="w-6 h-6 drop-shadow-md"
              >
                <circle cx="100" cy="100" r="90" fill="#7f1d1d" />
                <polygon points="80,65 80,135 140,100" fill="white" />
              </svg>
            </div>
          </div>
          )}
        </Link>
      ))}
    </div>
  );
};

export default Posts;
