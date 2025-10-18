"use client";
import Image from "next/image";
import { Plus, Minus, MessageCircle } from "lucide-react";
import { timeAgo, formatCompactNumber } from "@/lib/utils";
import Likes from "../common/Likes";
import CommentInput from "./CommentInput";
import DropDownItem from "../common/DropDownItem";
import Dislike from "../common/Dislike";
import HRLine from "../common/HRLine";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateComment } from "@/lib/mutations/CommentMutations";
import { deleteComment, saveComment } from "@/services/CommentService";
import useAuthStore from "@/store/useAuthStore";
import useActionStore from "@/store/useActionStore";
import { useState, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import useSocketStore from "@/store/useSocketStore";
import UserAvatar from "@/public/images/user-avatar.png";
import ReportModal from "../common/ReportModal";

const Comment = ({
  comment,
  postId,
  selected,
  depth = 0,
  searchComment,
  currentUserId,
  onNavigateReplies,
}) => {
  const t = useTranslations();
  const locale = useLocale();
  const [showReplies, setShowReplies] = useState(false);
  const [collapsed] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [commentSaveLoading, setCommentSaveLoading] = useState(false);
  const [commentDeleteLoading, setCommentDeleteLoading] = useState(false);
  const [formData, setFormData] = useState({
    postId,
    content: "",
    parentId: comment?._id,
  });
  const { connectSocket, socket } = useSocketStore();
  const [editComment, setEditComment] = useState({});
  const [openDropdown, setOpenDropdown] = useState(null);
  const [saveStatus, setSaveStatus] = useState(comment?.isSaved);
  const [reportModal,setReportModal] = useState(false);

  const id = useAuthStore((state) => state.data?.id);
  const queryClient = useQueryClient();
  const mutation = useCreateComment();
  const { counts, likeHandler, dislikeHandler, userActions, initializeCounts } =
    useActionStore();

  useEffect(() => {
    initializeCounts(
      comment?._id,
      comment?.upvoteCount || 0,
      comment?.downvoteCount || 0,
      comment?.hasUpvoted,
      comment?.hasDownvoted
    );
  }, [comment?._id]);

  const count = counts[comment?._id] || { like: 0, dislike: 0 };
  const userAction =
    userActions[comment?._id] || { liked: false, disliked: false };

  const createCommentReplyHandler = async () => {
    const isEditing = editComment[comment._id] === "edit";

    const payload = {
      data: isEditing ? { content: formData.content } : formData,
      isEdit: isEditing,
      id: isEditing ? comment._id : null,
    };

    try {
      const res = await mutation.mutateAsync(payload);
      if (res?.status === "success") {
        if (isEditing) {
          queryClient.setQueryData(["comments", postId, selected], (oldData) => {
            if (!oldData) return oldData;

            const updateRecursive = (items) =>
              items.map((item) => {
                if (item._id === comment._id) {
                  return { ...item, content: res.data.content };
                }
                if (item.replies?.length) {
                  return { ...item, replies: updateRecursive(item.replies) };
                }
                return item;
              });

            return {
              ...oldData,
              pages: oldData.pages.map((page) => ({
                ...page,
                items: updateRecursive(page.items),
              })),
            };
          });

          setEditComment((prev) => ({ ...prev, [comment._id]: "non-edit" }));
        } else {
          queryClient.setQueryData(["comments", postId, selected], (oldData) => {
            if (!oldData) return oldData;

            const updateRecursive = (items) =>
              items.map((item) => {
                if (item._id === comment._id) {
                  return {
                    ...item,
                    replies: item.replies ? [...item.replies] : [],
replyCount: (item.replyCount || 0) + 1,
                  };
                }
                if (item.replies?.length) {
                  return { ...item, replies: updateRecursive(item.replies) };
                }
                return item;
              });

            return {
              ...oldData,
              pages: oldData.pages.map((page) => ({
                ...page,
                items: updateRecursive(page.items),
              })),
            };
          });

          toast.success(t("PopUp.RepliedOnComment"));
        }

        setFormData((prev) => ({ ...prev, content: "" }));
        setIsFocused(false);

        if (!isEditing) {
          if (depth >= 2) {
            if (onNavigateReplies) onNavigateReplies();
          } else {
            setShowReplies(true);
          }
        }
      }
    } catch {
      toast.error(t("PopUp.FailReply"));
    }
  };

  const editCommentHandler = (commentContent) => {
    setEditComment((prev) => ({
      ...prev,
      [comment._id]: prev[comment._id] === "edit" ? "non-edit" : "edit",
    }));
    setFormData((prev) => ({ ...prev, content: commentContent }));
  };

  const deleteCommentHandler = async (commentId) => {
    setCommentDeleteLoading(true);
    try {
      const res = await deleteComment(commentId);
      if (res?.status === "success") {
        setEditComment((prev) => ({ ...prev, [commentId]: "non-edit" }));

        queryClient.setQueryData(["comments", postId, selected], (oldData) => {
          if (!oldData) return oldData;

          const removeFromList = (items, targetId) => {
            let deleted = false;
            let deletedDirectly = false;
            const newItems = [];

            for (const item of items) {
              if (item._id === targetId) {
                deleted = true;
                deletedDirectly = true;
                continue;
              }

              if (item.replies?.length) {
                const res = removeFromList(item.replies, targetId);
                if (res.deleted) {
                  deleted = true;
                  const dec = res.deletedDirectly ? 1 : 0;
                  newItems.push({
                    ...item,
                    replies: res.list,
                    replyCount: Math.max((item.replyCount || 0) - dec, 0),
                  });
                  continue;
                }
              }

              newItems.push(item);
            }

            return { list: newItems, deleted, deletedDirectly };
          };

          const pages = oldData.pages.map((page) => {
            const r = removeFromList(page.items, commentId);
            return { ...page, items: r.list };
          });

          return { ...oldData, pages };
        });
      }
    } catch {
      toast.error(t("PopUp.FailDeleteComment"));
    } finally {
      setCommentDeleteLoading(false);
    }
  };

  const saveCommentHandler = async () => {
    setCommentSaveLoading(true);
    try {
      const res = await saveComment(comment?._id);
      if (res?.status === "success") {
        setSaveStatus(!saveStatus);
        setOpenDropdown(null);
      }
    } catch {
      toast.error(t("PopUp.FailSaveComment"));
    } finally {
      setCommentSaveLoading(false);
    }
  };

  useEffect(() => {
    connectSocket();
    if (!socket || !postId) return;
    socket.emit("join-post", postId);
  }, [socket, postId]);

  return (
    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full ">
      {/* Avatar */}
      <div className="relative flex items-start sm:flex-col sm:items-center">
        <Image
          src={comment?.profilePicture || UserAvatar}
          alt={comment?.username}
          width={40}
          height={40}
          className="rounded-full w-6 h-6 sm:w-8 sm:h-8 object-cover z-10"
        />
      </div>

      {/* Comment Body */}
      <div className="flex-1 w-full">
        {/* Header */}
        <div className="text-sm text-gray-700 dark:text-gray-300 flex flex-wrap items-center gap-2">
          <span className="font-semibold text-primary dark:text-white">
            {comment.username}
          </span>
          <span className="text-xs pt-0.5 text-secondary dark:text-gray-50">
            · {timeAgo(comment.createdAt, locale)}
          </span>
        </div>

        {!collapsed && (
          <>
            {/* Content or Edit Mode */}
            <div className="mt-1 text-[13px] text-semi-primary dark:text-white break-words">
              {editComment[comment._id] !== "edit" ? (
                comment.content
              ) : (
                !searchComment && (
                  <CommentInput
                    loading={mutation.isPending}
                    formData={formData}
                    setFormData={setFormData}
                    onClick={createCommentReplyHandler}
                    isFocused={isFocused}
                    setIsFocused={setIsFocused}
                  />
                )
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-between flex-col sm:flex-row gap-2 pt-1.5 px-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              {!searchComment && (
                <div className="flex gap-1 sm:gap-4 items-center flex-wrap">
                  <Likes
                    likeAction={() => likeHandler(comment._id, "comment")}
                    likeCount={count.like}
                    isLiked={userAction.liked}
                    recent={true}
                  />
                  <Dislike
                    dislikeAction={() => dislikeHandler(comment._id, "comment")}
                    dislikeCount={count.dislike}
                    isDisliked={userAction.disliked}
                    recent={true}
                  />

                  {/* Reply Toggle */}
                  {id ? (
                    <button
                      onClick={() => setShowReplies((prev) => !prev)}
                      className="flex items-center gap-1 hover:underline"
                    >
                      {showReplies ? <Minus size={14} /> : <Plus size={14} />}
                      <MessageCircle
                        size={18}
                        className="sm:size-[20px]"
                        color="red"
                      />
                      <span className="text-[11px] sm:text-xs">
                        {formatCompactNumber(comment.replyCount || 0, locale)}
                      </span>
                    </button>
                  ) : (
                    <div className="relative group flex items-center gap-1 cursor-not-allowed text-gray-400">
                      <MessageCircle
                        size={18}
                        className="sm:size-[20px]"
                        color="gray"
                      />
                      <span className="text-[11px] sm:text-xs">
                        {formatCompactNumber(comment.replyCount || 0, locale)}
                      </span>
                      <span className="absolute top-6 left-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-berry text-white text-xs rounded px-2 py-1 whitespace-nowrap z-10">
                        {t("Main.LoginToComment")}
                      </span>
                    </div>
                  )}

                  {id && (
                    <DropDownItem
                      commentId={comment._id}
                      fewer={t("Main.ShowFewerComments")}
                      edit={t("Main.Edit")}
                      deleted={t("Main.Delete")}
                      isUser={id === comment?.userId}
                      editCommentHandler={() =>
                        editCommentHandler(comment.content)
                      }
                      deleteCommentHnadler={() =>
                        deleteCommentHandler(comment._id)
                      }
                      saveComment={saveCommentHandler}
                      commented={true}
                      isSaved={saveStatus}
                      commentSaveLoading={commentSaveLoading}
                      commentDeleteLoading={commentDeleteLoading}
                      openDropdown={openDropdown}
                      setOpenDropdown={setOpenDropdown}
                      setReportModal={setReportModal}
                    />
                  )}
                </div>
              )}
            </div>

            <HRLine className="h-[1px] my-0" />

            {/* Reply Input */}
            {showReplies && (
              <div className="mt-2 sm:mt-3 space-y-3 sm:space-y-4 pl-2 sm:pl-4">
                <CommentInput
                  loading={mutation.isPending}
                  formData={formData}
                  setFormData={setFormData}
                  onClick={createCommentReplyHandler}
                  isFocused={isFocused}
                  setIsFocused={setIsFocused}
                />
              </div>
            )}
          </>
        )}
      </div>
       {reportModal && <ReportModal show={()=>setReportModal(true)} onClose={()=>setReportModal(false)} targetId={comment?._id} targetType="comment"/>}
    </div>
  );
};

export default Comment;
