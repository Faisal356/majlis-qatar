"use client";

import { create } from "zustand";
import { toast } from "react-toastify";
import {
  likeAction,
  dislikeAction,
} from "@/services/LikeService";
import {
  commentLikeAction,
  commentDislikeAction,
} from "@/services/CommentService";
import useSocketStore from "./useSocketStore";

const useActionStore = create((set, get) => ({
  t: (key) => key,
  setTranslator: (translator) => set({ t: translator }),

  counts: {},
  userActions: {},
  recentActions: {},

  initializeCounts: (
    targetId,
    like = 0,
    dislike = 0,
    userLike = false,
    userDislike = false
  ) => {
    set((state) => ({
      counts: {
        ...state.counts,
        [targetId]: { like, dislike },
      },
      userActions: {
        ...state.userActions,
        [targetId]: { liked: userLike, disliked: userDislike },
      },
    }));
  },

  markRecentAction: (targetId) => {
    set((state) => ({
      recentActions: {
        ...state.recentActions,
        [targetId]: Date.now(),
      },
    }));
  },

  isRecentAction: (targetId) => {
    const recent = get().recentActions[targetId];
    return recent && Date.now() - recent < 1000;
  },

  applySocketUpdate: ({ targetId, voteCounts }) => {
    const current = get().counts[targetId] || { like: 0, dislike: 0 };

    const newCounts = {
      like: voteCounts?.likeCount ?? voteCounts?.upvoteCount ?? current.like,
      dislike:
        voteCounts?.dislikeCount ?? voteCounts?.downvoteCount ?? current.dislike,
    };

    set((state) => ({
      counts: {
        ...state.counts,
        [targetId]: newCounts,
      },
    }));
  },

  listenToSocketUpdates: () => {
    const socketStore = useSocketStore.getState();
    socketStore.connectSocket();

    const tryAttach = () => {
      const { socket, isConnected } = useSocketStore.getState();

      if (!socket || !isConnected) {
        setTimeout(tryAttach, 500);
        return;
      }

      // 🚫 Remove previous to avoid duplicate listeners
      socket.off("like-count-updated");
      socket.off("comment:vote");

      // ✅ Listen for Post Like/Dislike
      socket.on("like-count-updated", (data) => {
        const { targetId, voteCounts } = data;

        if (!get().isRecentAction(targetId)) {
          get().applySocketUpdate({ targetId, voteCounts });
        }
      });

      // ✅ Listen for Comment/Reply Like/Dislike
      socket.on("comment-vote-updated", (data) => {
        const targetId = data.commentId;
        const voteCounts = {
          likeCount: data.voteCounts?.upvoteCount,
          dislikeCount: data.voteCounts?.downvoteCount,
        };

        if (!get().isRecentAction(targetId)) {
          get().applySocketUpdate({ targetId, voteCounts });
        }
      });

    };

    tryAttach();
  },

  likeHandler: async (targetId, targetType) => {
    const { counts, userActions, t, markRecentAction } = get();
    const count = counts[targetId] || { like: 0, dislike: 0 };
    const action = userActions[targetId] || { liked: false, disliked: false };
    const isCanceling = action.liked;

    markRecentAction(targetId);

    const newCounts = {
      like: isCanceling ? Math.max(0, count.like - 1) : count.like + 1,
      dislike: action.disliked ? Math.max(0, count.dislike - 1) : count.dislike,
    };

    set((state) => ({
      counts: {
        ...state.counts,
        [targetId]: newCounts,
      },
      userActions: {
        ...state.userActions,
        [targetId]: { liked: !isCanceling, disliked: false },
      },
    }));

    try {
      if (targetType === "post") {
        await likeAction({
          targetId,
          targetType: "post",
          actionType: "like",
          source: "web",
        });
      } else {
        await commentLikeAction(targetId); // comment/reply
      }

    } catch {
      set((state) => ({
        counts: {
          ...state.counts,
          [targetId]: count,
        },
        userActions: {
          ...state.userActions,
          [targetId]: action,
        },
      }));
      toast.error(t("PopUp.LikeFailed"));
    }
  },

  dislikeHandler: async (targetId, targetType) => {
    const { counts, userActions, t, markRecentAction } = get();
    const count = counts[targetId] || { like: 0, dislike: 0 };
    const action = userActions[targetId] || { liked: false, disliked: false };
    const isCanceling = action.disliked;

    markRecentAction(targetId);

    const newCounts = {
      dislike: isCanceling ? Math.max(0, count.dislike - 1) : count.dislike + 1,
      like: action.liked ? Math.max(0, count.like - 1) : count.like,
    };

    set((state) => ({
      counts: {
        ...state.counts,
        [targetId]: newCounts,
      },
      userActions: {
        ...state.userActions,
        [targetId]: { disliked: !isCanceling, liked: false },
      },
    }));

    try {
      if (targetType === "post") {
        await dislikeAction({
          targetId,
          targetType: "post",
          actionType: "dislike",
          source: "web",
        });
      } else {
        await commentDislikeAction(targetId);
      }

    } catch {
      set((state) => ({
        counts: {
          ...state.counts,
          [targetId]: count,
        },
        userActions: {
          ...state.userActions,
          [targetId]: action,
        },
      }));
      toast.error(t("PopUp.DislikeFailed"));
    }
  },
}));

export default useActionStore;
