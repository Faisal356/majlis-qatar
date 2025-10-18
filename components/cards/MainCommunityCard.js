"use client";

import Dot from "@/components/icons/Dot";
import Comments from "@/components/common/Comments";
import Likes from "@/components/common/Likes";
import Share from "@/components/common/Share";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { getMediaUrl, timeAgo } from "@/lib/utils";
import useActionStore from "@/store/useActionStore";
import { useEffect, useState, useRef } from "react";
import UserAvatar from "@/public/images/user-avatar.png";
import Lightbox from "../common/LightBox";
import DropDownItem from "../common/DropDownItem";
import useAuthStore from "@/store/useAuthStore";
import Dislike from "../common/Dislike";
import HRLine from "../common/HRLine";
import useSocketStore from "@/store/useSocketStore";
import { useFunctions } from "@/hooks/useFunctions";
import ShareDropdown from "../common/ShareDropdown";
import SharePost from "../posts/SharePost";
import { motion } from "framer-motion";
import ProFancyVideoPlayer from "../posts/FancyVideoPlayer";
import ImageSlider from "../common/ImageSlider";
import ReportModal from "../common/ReportModal";
import { useRouter } from "next/navigation";

const PostImages = ({ images }) => {
  return images.length === 1 ? (
    <Image
      src={getMediaUrl(images[0])}
      alt="Post image"
      width={400}
      height={300}
      className="object-cover w-full h-[250px] sm:h-120 rounded-2xl"
    />
  ) : (
    <ImageSlider images={images} width={400} height={300} />
  );
};

const MainCommunityCard = ({
  item,
  setShareModal = "",
  profileShare = false,
  sort = "",
  saveHide,
}) => {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const { counts, likeHandler, dislikeHandler, userActions, initializeCounts } =
    useActionStore();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);
  const textRef = useRef(null);
  const [shareDropdown, setShareDropdown] = useState(false);
  const socket = useSocketStore((state) => state.socket);
  const [commentCount, setCommentCount] = useState(
    item?.post?.commentCount === 0 ? null : item?.post?.commentCount
  );
  const [shareCount, setShareCount] = useState(
    item?.post?.shareCount === 0 ? null : item?.post?.commentCount
  );
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const id = useAuthStore((state) => state?.data?.id);
  const postId = item?.post?.id;
  const [openDropdown, setOpenDropdown] = useState(null);
  const shareRef = useRef();
  const [reportModal, setReportModal] = useState(false);

  // Initialize like/dislike count
  useEffect(() => {
    initializeCounts(
      postId,
      item?.post?.likeCount || 0,
      item?.post?.dislikeCount || 0,
      item?.post?.isLiked,
      item?.post?.isDisliked
    );
  }, [postId]);

  const count = counts[postId] || { like: 0, dislike: 0 };
  const userAction = userActions[postId] || {
    liked: false,
    disliked: false,
  };

  const {
    handleButtonClick,
    savePostHandler,
    deletePostHandler,
    copyPostLink,
    requested,
    isFollow,
    saveLoading,
    deleteLoading,
    joinLoading,
    leaveLoading,
    saveStatus,
    hidePostHandler,
    hideLoading,
  } = useFunctions({ item, postId, setOpenDropdown, shareRef, sort, saveHide });

  const hasVideo = item?.post?.video;
  const isVideoContent = item?.post?.contentType === "video";
  const isNullContentWithVideo = item?.post?.contentType === null && hasVideo;

  // Intersection observer for autoplay video
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.5 }
    );

    const card = document.getElementById(`post-card-${item?.post?.id}`);
    if (card) {
      observer.observe(card);
    }

    return () => {
      if (card) observer.unobserve(card);
    };
  }, [item?.post?.id]);

  // ✅ Socket events for comments and shares with filtering
  useEffect(() => {
    if (!socket) return;

    const handleNewComment = (data) => {
      if (data.postId === postId) {
        setCommentCount(data.totalCommentCount);
      }
    };

    const handleNewShare = (data) => {
      if (data.postId === postId) {
        setShareCount(data.shareCount);
      }
    };

    socket.on("new-comment-home", handleNewComment);
    socket.on("new-share-home", handleNewShare);

    return () => {
      socket.off("new-comment-home", handleNewComment);
      socket.off("new-share-home", handleNewShare);
    };
  }, [socket, postId]);

  useEffect(() => {
    const el = textRef.current;
    if (el) {
      setIsTruncated(el.scrollHeight > el.clientHeight);
    }
  }, [item?.post?.text, isExpanded]);

  const postClickHandler = () => {
    router.push(`/post/${postId}`);
  };

  return (
    <div
      className={`space-y-2 rounded-sm shadow-sm px-4 pt-4 pb-2 bg-white hover:bg-wisp hover:dark:bg-dark-card-primary dark:bg-dark-card-secondary relative`}
      id={`post-card-${item?.post?.id}`}
    >
      <div onClick={postClickHandler} className="block w-full cursor-pointer">
        {/* User Info */}

        {item?.post?.sharedBy && (
          <>
            {/* Sharer Info */}
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-full overflow-hidden">
                <Image
                  src={
                    item?.post?.snapshot?.createdByProfile
                      ? getMediaUrl(
                        item?.post?.snapshot?.createdByProfile,
                          process.env.NEXT_PUBLIC_BASE_URL
                        )
                      : UserAvatar
                  }
                  alt="Sharer"
                  className="object-cover w-full h-full"
                  width={28}
                  height={28}
                />
              </div>
              <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                {item?.post?.snapshot?.createdByUsername} 
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {t("Main.SharedThisPost")} to <span className="text-berry align-bottom">{item?.name} </span>
              </span>
            </div>

            {/* Sharer's comment if exists */}
            {item?.post?.shareComment && (
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                {item.post?.shareComment}
              </p>
            )}

            {/* Shared post content */}
            <SharePost
              post={item?.post}
              sharedBy={item?.post?.sharedBy}
              profileShare={profileShare}
            />
          </>
        )}
        <div
          className={`${item?.post?.sharedBy ? "border border-gray-200 dark:border-gray-700 p-4 rounded-lg" : ""}`}
        >
          <div className="flex items-start gap-2 pb-2 relative">
            <div className="flex flex-col lg:flex-row items-start gap-3">
              <div className="w-8 h-8 rounded-full overflow-hidden">
                <Image
                  src={
                    item?.iconUrl
                      ? getMediaUrl(
                          item?.iconUrl,
                          process.env.NEXT_PUBLIC_BASE_URL
                        )
                      : UserAvatar
                  }
                  alt="User"
                  className="object-cover w-full h-full"
                  width={32}
                  height={32}
                />
              </div>
              <div className="flex flex-col">
                <div className="flex gap-2">
                  <span className="text-sm font-semibold text-primary dark:text-white">
                    {item?.name}
                  </span>
                  <span className="flex items-center gap-1 pt-0.5 text-xs text-secondary dark:text-white">
                    <Dot />
                    {timeAgo(item?.post?.createdAt, locale)}
                  </span>
                </div>
                {item?.post?.createdByUsername && (
                  <span className="text-xs text-gray-500 pt-1 dark:text-gray-400">
                    {t("Main.PostCreated")} {item?.post?.createdByUsername} 
                  </span>
                )}
              </div>
            </div>

            {/* Dropdown menu */}
            {id && (
              <div
                className="absolute -top-1 ltr:right-2 rtl:left-2 z-50"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                <DropDownItem
                  postId={postId}
                  fewer={t("Main.ShowFewerPosts")}
                  deleted={t("Main.Delete")}
                  isUser={id === item?.post?.userId}
                  deletePost={deletePostHandler}
                  savePost={savePostHandler}
                  saveLoading={saveLoading}
                  deleteLoading={deleteLoading}
                  isSaved={saveStatus}
                  openDropdown={openDropdown}
                  setOpenDropdown={setOpenDropdown}
                  setReportModal={setReportModal}
                  hidePostHandler={hidePostHandler}
                  hideLoading={hideLoading}
                />
              </div>
            )}

            {/* Join Button */}
            {item?.role !== "owner" &&
              (id ? (
                <motion.button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleButtonClick();
                  }}
                  disabled={joinLoading || leaveLoading}
                  whileTap={{ scale: 0.95 }}
                  animate={
                    isFollow
                      ? {
                          scale: [1, 1.05, 1],
                          boxShadow: [
                            "0 0 0px #8A1538",
                            "0 0 8px #8A1538",
                            "0 0 0px #8A1538",
                          ],
                        }
                      : requested
                        ? {
                            scale: [1, 1.05, 1],
                            boxShadow: [
                              "0 0 0px #FFC700",
                              "0 0 8px #FFC700",
                              "0 0 0px #FFC700",
                            ],
                          }
                        : {
                            scale: [1, 1.05, 1],
                            boxShadow: [
                              "0 0 0px #8A1538",
                              "0 0 8px #8A1538",
                              "0 0 0px #8A1538",
                            ],
                          }
                  }
                  transition={{ duration: 0.6 }}
                  className={`absolute rtl:left-16 ltr:right-16 text-[11px] rounded-full h-9 text-white min-w-fit px-4 transition-colors 
      bg-[#8A1538] 
      ${joinLoading || leaveLoading ? "opacity-50 cursor-not-allowed" : "hover:bg-[#8A1538]/90"}`}
                >
                  {isFollow
                    ? t("Main.Joined")
                    : item?.community_status === "private" && requested
                      ? t("Main.CancelRequest")
                      : t("Main.Join")}
                </motion.button>
              ) : (
                <div className="absolute rtl:left-10 ltr:right-10 group">
                  <button
                    disabled
                    className="text-[11px] rounded-full h-9 px-4 bg-gray-400 text-white opacity-70 cursor-not-allowed"
                  >
                    {t("Main.Join")}
                  </button>
                  {/* Tooltip with arrow */}
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-3 py-1 rounded-md bg-berry text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                    {t("Main.LoginToJoin")}
                    <div className="absolute left-1/2 -bottom-2 -translate-x-1/2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-l-transparent border-r-transparent border-t-berry"></div>
                  </div>
                </div>
              ))}
          </div>

          {/* Post Text */}
          <h3 className="text-[17px] font-semibold text-primary dark:text-white mt-1">
            {item?.post?.title}
          </h3>
          <p
            ref={textRef}
            className={`text-sm text-semi-primary dark:text-white mt-2 ${!isExpanded ? "line-clamp-2" : ""}`}
          >
            {item?.post?.text}
          </p>
          {isTruncated && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
              className="text-[#8A1538] dark:text-white underline text-xs font-medium cursor-pointer mt-1"
            >
              {isExpanded ? t("Main.ShowLess") : t("Main.ShowAll")}
            </button>
          )}

          {/* ✅ Shared Post Section (above media) */}
          {/* Media Preview */}
          <div className="block w-full mt-3">
            <PostImages images={item.post?.images} />
            {(isVideoContent || isNullContentWithVideo) && (
              <div
                className="mt-3"
                onClick={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
              >
                <ProFancyVideoPlayer
                  key={`video-${item?.post?.id}`}
                  src={getMediaUrl(item?.post?.video)}
                  videoId={`video-${item?.post?.id}`}
                  autoPlay={true}
                  pauseOnScroll={true}
                  isVisible={isVisible}
                  className="sm:h-120 h-[250px] w-full rounded-2xl"
                  locale={locale}
                />
              </div>
            )}
          </div>
                {item?.post?.sharedBy &&
                  <div className="flex gap-4 mt-3">
              <span>{count?.like} upvotes</span>
              <span>{commentCount || 0} comments</span>
            </div>
      }
        </div>
      </div>

      <HRLine height="h-[2px]" my="mt-4" />

      {/* Actions */}
      <div className="flex items-center justify-between">
        <div>
          <Likes
            likeAction={() => likeHandler(postId, "post")}
            isLiked={userAction.liked}
            likeCount={count?.like}
          />
        </div>

        <div>
          <Dislike
            dislikeAction={() => dislikeHandler(postId, "post")}
            isDisliked={userAction.disliked}
            dislikeCount={count?.dislike}
          />
        </div>

        <div>
          <Link href={`/post/${postId}`} className="block w-full">
            <Comments commentCount={commentCount} />
          </Link>
        </div>

        <div onClick={() => setShareDropdown(!shareDropdown)}>
          <Share shareCount={shareCount} ref={shareRef} />
          {shareDropdown && (
            <ShareDropdown
              open={shareDropdown}
              onClose={() => setShareDropdown(false)}
              copyPostLink={copyPostLink}
              setShareModal={setShareModal}
              item={item}
              profileShare={profileShare}
            />
          )}
        </div>
      </div>

      {/* Lightbox */}
      <Lightbox
        images={item?.post?.images?.map(getMediaUrl)}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
      {reportModal && (
        <ReportModal
          show={() => setReportModal(true)}
          onClose={() => setReportModal(false)}
          targetId={postId}
          targetType="post"
        />
      )}
    </div>
  );
};

export default MainCommunityCard;
