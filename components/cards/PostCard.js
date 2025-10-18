"use client";

import Dot from "@/components/icons/Dot";
import Visited from "@/components/common/Visited";
import Comments from "@/components/common/Comments";
import Likes from "@/components/common/Likes";
import Share from "@/components/common/Share";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { timeAgo } from "@/lib/utils";
import PlaceholderImage from "@/public/images/placeholder-post.png";
import { useEffect, useState } from "react";
import useActionStore from "@/store/useActionStore";
import useGlobalStore from "@/store/useGlobalStore";
import FancyVideoPlayer from "../posts/FancyVideoPlayer";
import Lightbox from "../common/LightBox";
import DropDownItem from "../common/DropDownItem";
import useAuthStore from "@/store/useAuthStore";
import { toast } from "react-toastify";
import Dislike from "../common/Dislike";
import { joinCommunity, leaveCommunity } from "@/services/CommunityService";
import { MessageCircle, Share2, ThumbsDown, ThumbsUp } from "lucide-react";
import HRLine from "../common/HRLine";
import { useFunctions } from "@/hooks/useFunctions";
import useSocketStore from "@/store/useSocketStore";
import ShareDropdown from "../common/ShareDropdown";

const PostCard = ({ item, community, postId = "", saved = false, voted = false,setShareModal }) => {
  const t = useTranslations();
  const locale = useLocale();
  const { likeHandler, dislikeHandler, counts, userActions, initializeCounts } =
    useActionStore();
  const socket = useSocketStore((state) => state.socket);
  const [shareDropdown,setShareDropdown] = useState(false);

  const [commentCount, setCommentCount] = useState(item?.commentCount === 0 ? null : item?.commentCount);
  const [shareCount, setShareCount] = useState(item?.shareCount === 0 ? null : item?.commentCount);

  const id = useAuthStore((state) => state.data?.id);

  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [isVisible, setIsVisible] = useState(false); // Track visibility

  useEffect(() => {
    initializeCounts(
      item?.id || item?._id,
      item?.likeCount === 0 ? null : item?.likeCount,
      item?.dislikeCount === 0 ? null : item?.dislikeCount,
      item?.isLiked,
      item?.isDisliked
    );
  }, [item?.id, item?._id]);

  const postKey = item?.id || item?._id;
  const count = counts[postKey] || { like: 0, dislike: 0 };
  const userAction = userActions[postKey] || {
    liked: false,
    disliked: false,
  };

  const getImageUrl = (url) => {
    if (!url) return PlaceholderImage;
    return url.startsWith("https")
      ? url
      : `${process.env.NEXT_PUBLIC_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  const getVideoUrl = (url) => {
    if (!url) return "";
    return url.startsWith("https")
      ? url
      : `${process.env.NEXT_PUBLIC_POST_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.5 }
    );

    const card = document.getElementById(`post-card-${postKey}`);
    if (card) {
      observer.observe(card);
    }

    return () => {
      if (card) observer.unobserve(card);
    };
  }, [postKey]);

  useEffect(() => {
    if (!socket) return;

    const handleNewComment = (data) => {
      if (data.postId === postKey) {
        setCommentCount(data.totalCommentCount);
      }
    };

    const handleNewShare = (data) => {
      if (data.postId === postKey) {
        setShareCount(data.shareCount);
      }
    };

    socket.on("new-comment-home", handleNewComment);
    socket.on("new-share-home", handleNewShare);

    return () => {
      socket.off("new-comment-home", handleNewComment);
      socket.off("new-share-home", handleNewShare);
    };
  }, [socket, postKey]);

  const { handleButtonClick, savePostHandler, deletePostHandler, copyPostLink, requested, isFollow, saveLoading, deleteLoading, joinLoading, leaveLoading } = useFunctions({ community, postId: postKey });
  return (
    <div
      className="rounded-sm shadow-sm bg-white hover:bg-wisp px-4 pt-4 pb-2 hover:dark:bg-dark-card-primary dark:bg-dark-secondary space-y-2 relative"
      id={`post-card-${postKey}`}
    >
      {/* Header: User info */}
      <Link href={`/post/${postKey}`} className="block w-full">
        <div className="flex items-start gap-2 pb-2 relative">
          {/* Left: Avatar + Community Name + Creator Username */}
          <div className="flex flex-col lg:flex-row items-start gap-3">
            {/* Avatar */}
            <div className="w-8 h-8 rounded-full overflow-hidden">
              <Image
                className="object-cover w-full h-full"
                src={getImageUrl(community?.iconUrl)}
                width={32}
                height={32}
                alt="User avatar"
              />
            </div>

            {/* Name + Creator */}
            <div className="flex flex-col">
              <div className="flex gap-2">
                <span className="text-sm font-semibold text-primary dark:text-white">
                  {community?.name}
                </span>
                <span className="flex items-center pt-0.5 gap-1 text-xs text-secondary dark:text-white">
                  <Dot /> {timeAgo(item?.createdAt,locale)}
                </span>
              </div>
              {community?.createdByUsername && (
                <span className="text-xs text-gray-500 pt-1 dark:text-gray-400">
                  {t("Main.PostCreated")}  {community?.createdByUsername}
                </span>
              )}
            </div>
          </div>

          {/* Right: Timestamp */}

          {/* Dropdown */}
          <div
            className="absolute -top-1 ltr:right-2 rtl:left-2 z-50"
            onClick={(e) => e.preventDefault()}
          >
            <DropDownItem
              postId={postKey}
              fewer={t("Main.ShowFewerPosts")}
              deleted={t("Main.Delete")}
              isUser={id === item?.userId}
              deletePost={deletePostHandler}
              savePost={savePostHandler}
              saveLoading={saveLoading}
              deleteLoading={deleteLoading}
              isSaved={item?.isSaved}
            />
          </div>
          {/* Join Button */}
          {!voted || !saved ? item?.role !== "owner" && (
            <button
              onClick={handleButtonClick}
              disabled={joinLoading || leaveLoading || (item?.status === "private" && requested)}
              className={`absolute rtl:left-16 ltr:right-16 text-[11px] rounded-full h-9 text-white min-w-fit px-4 transition-colors 
    bg-[#8A1538] 
    ${joinLoading || leaveLoading || (item?.status === "private" && requested)
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-[#8A1538]/90"}`}
            >
              {isFollow
                ? t("Main.Joined")
                : item?.status === "private" && requested
                  ? t("Main.Requested")
                  : t("Main.Join")}
            </button>
          ) : community?.role !== "owner" && (
            <button
              onClick={handleButtonClick}
              disabled={joinLoading || leaveLoading || (community?.status === "private" && requested)}
              className={`absolute rtl:left-16 ltr:right-16 text-[11px] rounded-full h-9 text-white min-w-fit px-4 transition-colors 
    bg-[#8A1538] 
    ${joinLoading || leaveLoading || (community?.status === "private" && requested)
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-[#8A1538]/90"}`}
            >
              {isFollow
                ? t("Main.Joined")
                : community?.status === "private" && requested
                  ? t("Main.Requested")
                  : t("Main.Join")}
            </button>
          )}
        </div>

        {/* Title & Text */}
        <h3 className="text-[17px] font-semibold mt-1 text-primary dark:text-white">
          {item?.title}
        </h3>
        <p className="text-sm text-semi-primary dark:text-white mt-2">
          {saved || voted ? item?.text : item?.content?.text}
        </p>
      </Link>

      {/* Media */}
      <div className="block w-full">
        {item?.images?.length === 1 && (
          <div className="relative h-120 w-full rounded-sm overflow-hidden mt-3">
            <Image
              src={getImageUrl(item?.images[0])}
              alt="Single image"
              className="object-cover w-full h-full"
              fill
              onClick={() => setLightboxIndex(0)}
            />
          </div>
        )}

        {item?.images?.length === 2 && (
          <div className="grid grid-cols-2 gap-2 h-120 mt-3">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="relative cursor-pointer rounded-sm overflow-hidden"
                onClick={() => setLightboxIndex(i)}
              >
                <Image
                  src={getImageUrl(item?.images[i])}
                  alt={`Image ${i + 1}`}
                  className="object-cover w-full h-full"
                  fill
                />
              </div>
            ))}
          </div>
        )}

        {item?.images?.length >= 3 && (
          <div className="grid grid-cols-2 gap-2 h-120 mt-3">
            <div
              className="relative col-span-1 h-full rounded-sm cursor-pointer overflow-hidden"
              onClick={() => setLightboxIndex(0)}
            >
              <Image
                src={getImageUrl(item?.images[0])}
                alt="Post image 1"
                className="object-cover w-full h-full"
                fill
              />
            </div>
            <div className="grid grid-rows-2 gap-2 h-full">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="relative cursor-pointer rounded-sm overflow-hidden"
                  onClick={() => setLightboxIndex(i)}
                >
                  <Image
                    src={getImageUrl(item?.images[i]) || PlaceholderImage}
                    alt={`Post image ${i + 1}`}
                    className="object-cover w-full h-full"
                    fill
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {item?.contentType === "video" && item?.video && (
          <div
            className="mt-3"
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <FancyVideoPlayer
              key={`video-${postKey}-${isVisible}`}
              src={getVideoUrl(item?.video)}
              videoId={`video-${postKey}`}
              size="large"
              pauseOnScroll={true}
              autoPlay={true}
            />
          </div>
        )}
      </div>

      {/* <div className="flex justify-between items-center pt-3">
        <div className="flex gap-4">
          <div className="flex items-center gap-1">
            <ThumbsUp size={15} color="blue" /> <span className="text-xs align-middle">{count?.like}</span><span className="hidden text-xs lg:block">{t("Main.Like")}</span>
          </div>

          <div className="flex items-center gap-1">
            <ThumbsDown size={15} color="brown" /> <span className="text-xs align-middle">{count?.dislike}</span> <span className="hidden text-xs lg:block">{t("Main.Dislike")}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="flex items-center gap-1">
            <MessageCircle size={15} color="red" /> <span className="text-xs align-middle">{item?.commentCount}</span> <span className="hidden text-xs lg:block">{t("Main.Comments")}</span>
          </div>
          <div className="flex items-center gap-1">
            <Share2 size={15} color="green" />{" "}
            <span className="text-xs align-middle">{shareCount}</span>{" "}
            <span className="hidden text-xs lg:block">{t("Main.Share")}</span>
          </div>
        </div>
      </div> */}

      <HRLine height="h-[2px]" my="mt-4" />
      {/* Actions */}
      <div className="flex items-center justify-between">

        <div><Likes
          likeAction={() => likeHandler(postKey, "post")}
          isLiked={userAction.liked}
          likeCount={count?.like}
        /></div>

        <div><Dislike
          dislikeAction={() => dislikeHandler(postKey, "post")}
          isDisliked={userAction.disliked}
          dislikeCount={count?.dislike}
        /></div>

        <div><Link href={`/post/${postKey}`} className="block w-full">
          <Comments commentCount={commentCount} />
        </Link>
        </div>

        <div onClick={()=>setShareDropdown(!shareDropdown)}>
          <Share shareCount={shareCount} />
          {shareDropdown && <ShareDropdown copyPostLink={copyPostLink} setShareModal={setShareModal} item={{...community,post:{...item}}}/>}
        </div>

      </div>

      <Lightbox
        images={item?.images?.map(getImageUrl)}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </div>
  );
}

export default PostCard;
