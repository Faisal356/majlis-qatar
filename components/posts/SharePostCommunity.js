"use client";

import React, { useState } from "react";
import Modal from "@/components/Modal/Modal";
import { useTranslations } from "next-intl";
import Image from "next/image";
import Dot from "../icons/Dot";
import useGlobalStore from "@/store/useGlobalStore";
import { timeAgo } from "@/lib/utils";
import DefaultImage from "@/public/images/3.png";
import { createShare } from "@/services/ShareServie";
import { toast } from "react-toastify";
import Loader from "../common/Loader";

/**
 * @typedef {Object} SaveDraftPostProps
 * @property {boolean} show
 * @property {Function} onClose
 * @property {Function} CreatePostHandler
 */

const SharePostCommunity = ({ show, onClose }) => {
  const [is_draft, setIsDraft] = useState(false);
  const { post } = useGlobalStore();
  const [loading,isLoading] = useState(false);
  const bannerUrl = post?.profile_picture
    ? `${process.env.NEXT_PUBLIC_POST_BASE_URL}${post?.profile_picture}`
    : DefaultImage;
  const t = useTranslations();

  const [shareComment, setShareComment] = useState("");

  const shareContent = {
    originalPostId: post?._id,
    communityId: post?.communityId,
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
        toast.success(res?.message);
      }
    } catch (error) {
      toast?.error(error?.message);
    }finally{
      isLoading(false);
    }
  };

  return (
    <Modal
      show={show}
      maxWidth="2xl"
      onClose={onClose}
      modalTitle={
        <h2 className="text-xl font-bold text-black flex items-center gap-2">
          {t("Main.SharePost")}
        </h2>
      }
    >
      <div className="p-6 flex flex-col gap-6">
        {/* Header Info */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full overflow-hidden">
              <Image src={bannerUrl} width={32} height={32} alt="User" />
            </div>
            <div className="flex flex-col text-sm">
              <span className="font-semibold text-black">
                {post?.createdByUsername}
              </span>
              <div className="flex flex-wrap items-center gap-2 text-xs text-monsoon">
                <span className="flex items-center gap-1">
                  <Dot /> {timeAgo(post?.createdAt)}
                </span>
                <span className="flex items-center gap-1">
                  <Dot /> {t("Main.BecauseYouVisitedThisCommunity")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Post Content */}
        <div className="flex flex-col gap-2">
          <h3 className="text-[17px] font-semibold text-black">{post?.name}</h3>
          <h2 className="text-lg font-semibold text-black">{post?.title}</h2>
          <p className="text-md text-black">{post?.content?.text}</p>

          <div className="mt-2">
            <input
              type="text"
              value={shareComment}
              onChange={handleShareCommentchange}
              className="border-none outline-none w-full h-11 py-4"
              placeholder="write something..."
            />
          </div>

          {post?.contentType === "image" && post?.content?.images[0] && (
            <div className="mt-4">
              <Image
                src={post?.content?.images[0]}
                alt="Post Image"
                className="w-full h-auto rounded-md object-cover"
                width={500}
                height={600}
              />
            </div>
          )}

          {post?.contentType === "video" && post?.content?.video && (
            <div className="mt-4">
              <video
                src={post?.content?.video}
                controls
                className="w-full max-h-[500px] rounded-md"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-full bg-harp text-black font-semibold hover:bg-haze transition"
          >
            {t("Main.Cancel")}
          </button>
          <button
            type="button"
            disabled={!shareComment || loading}
            onClick={createShareHandler}
            className="px-6 py-2 rounded-full bg-rose-100 text-rosy disabled:cursor-not-allowed  hover:text-white font-semibold hover:bg-berry transition"
          >
            {loading ? <Loader/>:t("Main.Save")}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default SharePostCommunity;
