"use client";

import { useState } from "react";
import Comment from "./Comment";
import { Plus, Minus } from "lucide-react";
import NoData from "../profile/NoData";
import { useTranslations } from "next-intl";

const MAX_DEPTH = 2;

const CommentThread = ({
  comments,
  postId,
  selected,
  depth = 0,
  isChild = false,
  searchComment,
  currentUserId,
}) => {
  const [expandedComments, setExpandedComments] = useState({});
  const [replyStack, setReplyStack] = useState([]);
  const t = useTranslations();

  const toggleReplies = (id) => {
    setExpandedComments((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const findCommentById = (commentsList, id) => {
    for (let c of commentsList) {
      if (c._id === id) return c;
      if (c.replies) {
        const found = findCommentById(c.replies, id);
        if (found) return found;
      }
    }
    return null;
  };

  const activeCommentId = replyStack[replyStack.length - 1] || null;
  const currentComments = activeCommentId
    ? findCommentById(comments, activeCommentId)?.replies || []
    : comments;

  if (!Array.isArray(comments)) return null;

  return (
    <div className="w-full">
      {replyStack.length > 0 && (
        <button
          onClick={() => setReplyStack((prev) => prev.slice(0, -1))}
          className="mb-2 text-xs text-blue-600 dark:text-blue-400 hover:underline"
        >
          ← {t("Main.Back")}
        </button>
      )}

      {currentComments?.length > 0 ? (
        currentComments
          .filter((comment) => comment && comment._id)
          .map((comment) => {
            const showReplies = expandedComments[comment._id] ?? true;
            const hasReplies =
              Array.isArray(comment.replies) && comment.replies.length > 0;

            return (
              <div
                key={comment._id}
                className="relative group hover:bg-wisp dark:hover:bg-dark-card-secondary cursor-pointer rounded-md transition"
              >
                <div className="flex flex-col sm:flex-row items-start p-1.5 gap-2 w-full">
                  <div className="flex-1 w-full">
                    <Comment
                      comment={comment}
                      postId={postId}
                      selected={selected}
                      depth={depth}
                      searchComment={searchComment}
                      currentUserId={currentUserId}
                      onNavigateReplies={() =>
                        setReplyStack((prev) => [...prev, comment._id])
                      }
                    />

                    {hasReplies && (
                      <button
                        onClick={() => toggleReplies(comment._id)}
                        className="ltr:ml-1 sm:ltr:ml-1 rtl:mr-1 sm:rtl:mr-1 mt-2 sm:mt-0 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white dark:bg-dark-secondary border border-gray-300 dark:border-dark-active-primary flex items-center justify-center z-10 hover:scale-110 transition"
                      >
                        {showReplies ? (
                          <Minus
                            size={11}
                            className="sm:size-[12px] text-gray-700 dark:text-gray-300"
                          />
                        ) : (
                          <Plus
                            size={11}
                            className="sm:size-[12px] text-gray-700 dark:text-gray-300"
                          />
                        )}
                      </button>
                    )}

                    {showReplies && hasReplies && (
                      <>
                        {depth < MAX_DEPTH ? (
                          <div className="relative -top-2 ltr:-left-0.5 rtl:-right-0.5 ltr:ml-4 sm:ltr:ml-4.5 rtl:mr-4 sm:rtl:mr-4.5 mt-2">
                            <div className="ltr:border-l rtl:border-r border-gray-300 dark:border-gray-600 ltr:pl-3 rtl:pr-3 sm:pl-4">
                              <CommentThread
                                comments={comment.replies}
                                postId={postId}
                                selected={selected}
                                depth={depth + 1}
                                isChild={true}
                                searchComment={searchComment}
                                currentUserId={currentUserId}
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="ltr:ml-3 sm:ltr:ml-4.5 rtl:mr-3 sm:rtl:mr-4.5 mt-2">
                            <button
                              onClick={() =>
                                setReplyStack((prev) => [...prev, comment._id])
                              }
                              className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                            >
                              {t("Main.ViewMoreReplies", {
                                count: comment.replies.length,
                              })}
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
      ) : (
        <NoData message={t("PopUp.NoCommentsFound")} />
      )}
    </div>
  );
};

export default CommentThread;
