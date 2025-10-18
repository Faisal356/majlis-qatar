"use client";

import React, { useState } from "react";
import Modal from "@/components/Modal/Modal";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import Dot from "../icons/Dot";
import DropDownItem from "../common/DropDownItem";
import useGlobalStore from "@/store/useGlobalStore";
import { timeAgo } from "@/lib/utils";
import InputField from "../FormControls/InputField";
import { createShare } from "@/services/ShareServie";
import { toast } from "react-toastify";
import FancyVideoPlayer from "./FancyVideoPlayer";
import Button from "../common/Button";
import Loader from "../common/Loader";
import CommunitySelect from "../common/CommunitySelect";
import { useRelatedCommunitiesPost } from "@/lib/queries/CommunityQueries";

/**
 * @typedef {Object} SaveDraftPostProps
 * @property {boolean} show
 * @property {Function} onClose
 * @property {Function} CreatePostHandler
 */

const SharePost = ({ show, onClose }) => {
  const [is_draft, setIsDraft] = useState(false);
  const t = useTranslations();
  const locale = useLocale();

  const { post } = useGlobalStore();

  const { data } = useRelatedCommunitiesPost();
  const [loading, isLoading] = useState(false);

  const [shareComment, setShareComment] = useState("");

  const [communityId, setCommunityId] = useState("");

  const shareContent = {
    originalPostId: post?.post?.id,
    communityId: communityId,
    shareComment: shareComment,
    source: "web",
    visibility: "public",
  };

  const handleShareCommentchange = (e) => {
    setShareComment(e.target.value);
  };

  const createShareHandler = async () => {
    isLoading(true);
    try {
      const res = await createShare(shareContent);
      if (res?.status === "success") {
        toast.success(t("PopUp.PostShared"));
        onClose();
        setShareComment("")
      }
    } catch (error) {
      toast?.error(t("PopUp.ShareError"));
    }
    finally {
      isLoading(false);
    }
  };

  return (
    <Modal
      show={show}
      maxWidth="2xl"
      onClose={onClose}
      modalTitle={
        <h2 className="text-xl font-bold text-black dark:text-white flex items-center gap-2">
          {t("Main.SharePost")}
        </h2>
      }
    >
      <div className="p-6 flex flex-col gap-6">
        {/* Header Info */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full overflow-hidden">
              <Image
                src={post?.createdByProfile}
                width={32}
                height={32}
                alt="User"
              />
            </div>
            <div className="flex flex-col">
              <div className="flex gap-2">
                <span className="text-sm font-semibold text-primary dark:text-white">
                  {post?.name}
                </span>
                <span className="flex items-center gap-1 pt-0.5 text-xs text-secondary dark:text-white">
                  <Dot />
                  {timeAgo(post?.post?.createdAt, locale)}
                </span>
              </div>
              {post?.post?.createdByUsername && (
                <span className="text-xs text-gray-500 pt-1 dark:text-gray-400">
                  {t("Main.PostCreated")} {post?.post?.createdByUsername}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Post Content */}
        <div className="flex flex-col gap-2">
          <h3 className="text-[17px] font-semibold text-primary dark:text-white mt-1">
            {post?.post?.title}
          </h3>
          <p className="text-sm text-semi-primary dark:text-white mt-2 ">
            {post?.post?.text}
          </p>
          <p className="text-md text-black">{post?.content?.text}</p>
          <CommunitySelect
            community={communityId}
            setCommunity={(value) =>
              setCommunityId(value)
            }
            data={data?.communities}
            sharePost={true}
          />
          <div className="mt-2">
            <input
              type="text"
              value={shareComment}
              onChange={handleShareCommentchange}
              className="border-none outline-none h-20 w-full"
              placeholder={t("Main.WriteSomething")}
            />
          </div>

          {post?.post?.contentType === "image" && post?.post?.images?.[0] && (
            <div className="mt-4">
              <Image
                src={post?.post?.images[0]}
                alt="Post Image"
                className="w-full h-auto rounded-md object-cover"
                width={500}
                height={600}
              />
            </div>
          )}

          {post?.post?.contentType === "video" && post?.post?.video && (
            <div
              className="mt-3"
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <FancyVideoPlayer
                key={`video-${post?.post?.id}-${isVisible}`}
                src={getMediaUrl(post?.post?.video)}
                videoId={`video-${post?.post?.id}`}
                size="large"
                pauseOnScroll={true}
                autoPlay={true}
              />
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
          <Button
            variant="primary"
            onClick={onClose}
            className="px-6 py-2 rounded-full bg-harp text-black"
          >
            {t("Main.Cancel")}
          </Button>
          <Button
            type="button"
            variant="dark"
            disabled={!shareComment || loading}
            onClick={createShareHandler}
            className="px-6 py-2 rounded-full disabled:cursor-not-allowed text-white"
          >
            {loading ? <Loader spinnerColor="border-white" /> : t("Main.Save")}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default SharePost;
