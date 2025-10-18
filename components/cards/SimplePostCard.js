import Comments from "@/components/common/Comments";
import Likes from "@/components/common/Likes";
import Image from "next/image";
import Link from "next/link";
import DefaultImage from "@/public/images/post.png";
import { formatCompactNumber, timeAgo } from "@/lib/utils";
import Dislike from "../common/Dislike";
import { MessageCircle, ThumbsDown, ThumbsUp } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

const PostCard = ({ postImg = true, item }) => {
  const t = useTranslations();
  const locale = useLocale();

  const likeCount = formatCompactNumber(item?.likeCount, locale);
  const dislikeCount = formatCompactNumber(item?.dislikeCount, locale);
  const commentCount = formatCompactNumber(item?.likeCount, locale);
  const getMediaUrl = (url, baseUrl = process.env.NEXT_PUBLIC_BASE_URL) => {
    if (!url) return DefaultImage;
    return url.startsWith("https")
      ? url
      : `${baseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  return (
    <Link
      href={`/post/${item?._id}`}
      className="flex flex-col w-full space-y-4 mt-2"
    >
      {/* Top Row: Left Text + Right Media */}
      <div className="flex justify-between items-center gap-4 w-full">
        {/* Left Content */}
        <div className="flex flex-col space-y-1 flex-1">
          {/* Username + Time */}
          <div className="flex items-center gap-2">
            {/* Avatar */}
            <div className="w-8 h-8 rounded-full overflow-hidden shrink-0">
              <Image
                src={getMediaUrl(item?.iconUrl)}
                width={32}
                height={32}
                alt="User Icon"
                className="object-cover w-full h-full"
              />
            </div>
            {/* Username + Time */}
            <span className="text-xs font-semibold text-black dark:text-white">
              {item?.createdByUsername}
            </span>
            <span className="ml-2 text-[10px] text-gray-500 dark:text-gray-50 font-normal">
              {timeAgo(item?.createdAt, locale)}
            </span>
          </div>

          {/* Title */}
          <p className="text-[12px] text-black dark:text-white line-clamp-2 pr-2">
            {item?.title}
          </p>
          <div className="flex px-1 gap-2 sm:gap-8 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] align-middle">{likeCount}</span>
              <span className="text-[10px] align-middle">Comments</span>
            </div>

            <div className="flex items-center gap-1">
              <span className="text-[10px] align-middle">{likeCount}</span>
              <span className="text-[10px] align-middle">Upvotes</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col space-y-1">
          {/* Right Side: Media */}
          {postImg &&
            item?.content?.type === "image" &&
            item?.content?.images?.[0] && (
              <div className="w-[93px] h-[93px] rounded-lg overflow-hidden shrink-0">
                <Image
                  src={getMediaUrl(item?.content?.images[0])}
                  alt="Post Visual"
                  width={93}
                  height={93}
                  className="object-cover w-full h-full rounded-lg"
                />
              </div>
            )}

          {item?.content?.type === "video" && item?.content?.video && (
            <div className="w-[93px] h-[93px] relative rounded-lg overflow-hidden shrink-0">
              <video
                src={getMediaUrl(item?.content?.video)}
                controls={false}
                muted
                className="w-full h-full object-cover rounded-lg"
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
        </div>
      </div>
    </Link>
  );
};

export default PostCard;
