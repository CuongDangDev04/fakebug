"use client";

import { useEffect, useState, useRef } from "react";
import { ThumbsUp } from "lucide-react";
import { postReactionsService } from "@/services/postReactionsService";
import { useUserStore } from "@/stores/userStore";
import { ReactedUser, ReactionType } from "@/types/post";
import { notificationService } from "@/services/notificationService";
import { useMediaQuery } from "@/hooks/useMediaQuery";

const reactions = [
  { name: "Thích", url: "/reactions/like.svg", type: "like" },
  { name: "Yêu thích", url: "/reactions/love.svg", type: "love" },
  { name: "Haha", url: "/reactions/haha.svg", type: "haha" },
  { name: "Wow", url: "/reactions/wow.svg", type: "wow" },
  { name: "Buồn", url: "/reactions/sad.svg", type: "sad" },
  { name: "Phẫn nộ", url: "/reactions/angry.svg", type: "angry" },
];

const reactionColors: Record<ReactionType, string> = {
  like: "text-blue-600 dark:text-[#4497f5]",
  love: "text-red-500",
  haha: "text-yellow-500",
  wow: "text-yellow-500",
  sad: "text-yellow-500",
  angry: "text-orange-500",
};

export default function ReactionButton({
  postId,
  reactedUsers,
  postOwnerId,
  onReacted,
  isPending = false,
}: {
  postId: number;
  reactedUsers: ReactedUser[];
  postOwnerId: number;
  onReacted?: (reaction: ReactionType | null) => void;
  isPending?: boolean;
}) {
  const currentUser = useUserStore((state) => state.user);
  const isMobile = useMediaQuery("(max-width: 768px)");

  const [selectedReaction, setSelectedReaction] = useState<ReactionType | null>(
    null
  );
  const [showReactions, setShowReactions] = useState(false);

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const longPressTriggered = useRef(false);
  const isSelectingReaction = useRef(false);

  useEffect(() => {
    if (currentUser) {
      const userReaction = reactedUsers.find((u) => u.id === currentUser.id);
      setSelectedReaction(userReaction ? userReaction.type : null);
    }
  }, [currentUser, reactedUsers]);

  const clearAllTimeouts = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
  };

  const handleReact = async (reaction: ReactionType) => {
    if (isPending) return;
    if (!currentUser) return;
    setSelectedReaction(reaction);
    setShowReactions(false);
    clearAllTimeouts();
    onReacted?.(reaction);

    postReactionsService
      .react(postId, currentUser.id, reaction)
      .catch((err) => {
        console.error("Failed to react:", err);
      });

    if (currentUser.id !== postOwnerId) {
      notificationService
        .sendNotification(
          postOwnerId,
          `${currentUser.first_name} ${currentUser.last_name} đã ${reactionName(
            reaction
          )} bài viết của bạn.`,
          `/bai-viet/${postId}`,
          currentUser.avatar_url || ""
        )
        .catch((err) => console.error("Failed to send notification:", err));
    }
  };

  const handleRemoveReaction = async () => {
    if (!currentUser) return;
    setSelectedReaction(null);
    onReacted?.(null);
    postReactionsService.removeReaction(postId, currentUser.id).catch((err) => {
      console.error("Failed to remove reaction:", err);
    });
  };

  const handleButtonClick = async () => {
    if (selectedReaction) {
      await handleRemoveReaction();
    } else {
      await handleReact("like");
    }
  };

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setShowReactions(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setShowReactions(false);
    }, 200);
  };

  const handleTouchStart = () => {
    longPressTriggered.current = false;
    isSelectingReaction.current = false;
    timeoutRef.current = setTimeout(() => {
      setShowReactions(true);
      longPressTriggered.current = true;
    }, 500);
  };

  const handleTouchEnd = async () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    // Nếu vừa chọn reaction thì không giữ popup
    if (isSelectingReaction.current) {
      isSelectingReaction.current = false;
      return;
    }

    if (longPressTriggered.current) {
      hideTimeoutRef.current = setTimeout(() => {
        setShowReactions(false);
      }, 3000);
    } else {
      await handleButtonClick();
    }
  };

  const reactionName = (reaction: ReactionType) => {
    switch (reaction) {
      case "like":
        return "thích";
      case "love":
        return "yêu thích";
      case "haha":
        return "cười haha";
      case "wow":
        return "thể hiện sự ngạc nhiên";
      case "sad":
        return "cảm thấy buồn";
      case "angry":
        return "phẫn nộ";
      default:
        return "phản ứng";
    }
  };

  return (
    <div
      onMouseEnter={!isMobile ? handleMouseEnter : undefined}
      onMouseLeave={!isMobile ? handleMouseLeave : undefined}
      onTouchStart={isMobile ? handleTouchStart : undefined}
      onTouchEnd={isMobile ? handleTouchEnd : undefined}
      onTouchCancel={isMobile ? handleTouchEnd : undefined}
      className="relative min-w-0 flex-1 select-none"
      style={{
        WebkitUserSelect: "none",
        userSelect: "none",
        WebkitTouchCallout: "none",
      }}
    >
      <button
        type="button"
        disabled={isPending}
        onClick={!isMobile && !isPending ? handleButtonClick : undefined}
        onContextMenu={(e) => isMobile && e.preventDefault()}
        className={`ui-btn ui-btn-ghost ui-action-btn w-full select-none ${
          isPending ? "cursor-not-allowed" : ""
        } ${selectedReaction ? reactionColors[selectedReaction] : ""}`}
      >
        {selectedReaction ? (
          <img
            src={
              reactions.find((r) => r.type === selectedReaction)?.url ||
              "/reactions/like.svg"
            }
            alt={selectedReaction}
            className={`w-5 h-5 ${isPending ? "opacity-60" : ""}`}
          />
        ) : (
          <ThumbsUp size={18} className={isPending ? "opacity-60" : ""} />
        )}

        <span
          className={`text-sm font-medium select-none ${
            isPending ? "text-gray-400" : ""
          }`}
        >
          {selectedReaction
            ? reactions.find((r) => r.type === selectedReaction)?.name
            : "Thích"}
        </span>
      </button>

      {showReactions && !isPending && (
        <div className="absolute bottom-12 left-0 z-50 flex w-max max-w-[90vw] justify-center gap-1 rounded-full border border-gray-200 bg-white px-2 py-2 shadow-xl dark:border-dark-border dark:bg-dark-card sm:gap-2 sm:px-3">
          {reactions.map((r) => (
            <button
              key={r.type}
              onClick={(e) => {
                e.stopPropagation();
                isSelectingReaction.current = true;
                handleReact(r.type as ReactionType);
              }}
              onTouchEnd={(e) => {
                e.stopPropagation();
                isSelectingReaction.current = true;
                handleReact(r.type as ReactionType);
              }}
              aria-label={r.name}
              className="rounded-full p-1 transition-transform hover:scale-125"
            >
              <img src={r.url} alt={r.name} className="h-8 w-10 sm:w-12" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
