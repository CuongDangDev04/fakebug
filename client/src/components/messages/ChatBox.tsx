"use client";

import Link from "next/link";
import { useChatMessages } from "@/hooks/useChatMessages";
import { useUserOnlineStatus } from "@/hooks/useUserOnlineStatus";
import { useEffect, useMemo, useRef, useState } from "react";
import Loader from "@/components/common/users/Loader";
import { useFriendMessagesStore } from "@/stores/friendMessagesStore";
import { ChatBoxProps } from "@/types/chatBoxProps";
import {
  ArrowDown,
  EllipsisVertical,
  Laugh,
  Phone,
  SendHorizontal,
  Video,
} from "lucide-react";
import { messageService } from "@/services/messageService";
import { useChatStore } from "@/stores/chatStore";
import ForwardFriendsModal from "@/components/messages/ForwardFriendsModal";
import { useChatInfiniteScroll } from "@/hooks/useChatInfiniteScroll";
import { userService } from "@/services/userService";
import MessageInput from "./MessageInput"; // Import component mới
import { toast } from "sonner";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/vi";

dayjs.extend(relativeTime);
dayjs.locale("vi");

export const formatRelativeTime = (time: string | Date) => {
  return dayjs(time).fromNow();
};

export default function ChatBox({
  currentUserId,
  targetUserId,
  onStartCall,
  onBack,
}: ChatBoxProps & {
  onStartCall?: (type: "audio" | "video") => void;
  onBack?: () => void;
}) {
  const { messages, loading, loadMore } = useChatMessages(
    currentUserId,
    targetUserId
  );
  const {
    isOnline: isTargetOnline,
    lastSeen,
    formatLastSeen,
  } = useUserOnlineStatus(targetUserId);
  const markAsReadInSidebar = useFriendMessagesStore(
    (state) => state.markAsRead
  );
  const messagesContainerRef = useRef<HTMLDivElement>(null!);
  const { loadingMore, showScrollToBottom, scrollToBottom } =
    useChatInfiniteScroll(messagesContainerRef, loadMore, messages);

  const [input, setInput] = useState("");
  const [showTime, setShowTime] = useState<{ [id: string]: boolean }>({});
  const [hoveredMsgId, setHoveredMsgId] = useState<number | null>(null);
  const [openedOptionsMsgId, setOpenedOptionsMsgId] = useState<number | null>(
    null
  );
  const dropdownRef = useRef<HTMLDivElement>(null);
  const reactionEmojis = ["❤️", "😆", "😮", "😢", "😡", "👍", "👎"];
  const [openedReactionMsgId, setOpenedReactionMsgId] = useState<number | null>(
    null
  );
  const [viewingReactionsMsg, setViewingReactionsMsg] = useState<number | null>(
    null
  );
  const removeMessageById = useChatStore((state) => state.removeMessageById);
  const [showForwardModal, setShowForwardModal] = useState(false);
  const [forwardMessageId, setForwardMessageId] = useState<number | null>(null);
  const [targetUser, setTargetUser] = useState<any>(null);
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockedBy, setBlockedBy] = useState<number | null>(null);
  const prevMessagesRef = useRef<typeof messages>([]);

  useEffect(() => {
    const prev = prevMessagesRef.current;
    const curr = messages;

    const prevLast = prev[prev.length - 1];
    const currLast = curr[curr.length - 1];

    if (!prevLast || !currLast || currLast.id !== prevLast.id) {
      const isNewMessageFromOther =
        currLast?.sender?.id === targetUserId && curr.length > prev.length;
      const isNewMessageFromMe =
        currLast?.sender?.id === currentUserId && curr.length > prev.length;

      if (isNewMessageFromMe || isNewMessageFromOther) {
        scrollToBottom();
      }
    }

    prevMessagesRef.current = messages;
  }, [messages, currentUserId, targetUserId, scrollToBottom]);

  useEffect(() => {
    document.title = "Tin nhắn";
  }, []);
  useEffect(() => {
    if (!targetUserId) return;
    messageService.checkBlock(targetUserId).then((res) => {
      setIsBlocked(res.isBlocked);
      setBlockedBy(res.blockedBy);
    });
  }, [targetUserId]);

  useEffect(() => {
    const hasUnread = messages.some(
      (msg) => msg.sender.id === targetUserId && !msg.is_read
    );
    if (hasUnread) {
      const socket = (window as any).chatSocket;
      socket?.emit("markAsRead", {
        fromUserId: targetUserId,
        toUserId: currentUserId,
      });
      markAsReadInSidebar(targetUserId);
    }
  }, [messages, currentUserId, targetUserId, markAsReadInSidebar]);

  const handleSend = () => {
    const content = input.trim();
    if (!content) return;

    const socket = (window as any).chatSocket;
    socket?.emit("sendMessage", {
      senderId: currentUserId,
      receiverId: targetUserId,
      content,
    });

    setInput("");
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const uniqueMessages = useMemo(() => {
    const seen = new Set();
    return messages.filter((msg) => {
      if (seen.has(msg.id)) return false;
      seen.add(msg.id);
      return true;
    });
  }, [messages]);

  const lastSentByMe = [...uniqueMessages]
    .reverse()
    .find((msg) => msg.sender.id === currentUserId);

  useEffect(() => {
    if (messages.length > 0) {
      const msg = messages[0];
      const user = msg.sender.id === currentUserId ? msg.receiver : msg.sender;
      setTargetUser(user);
    } else if (!targetUser) {
      userService.getPublicUserInfo(targetUserId).then((res) => {
        if (res) setTargetUser(res);
      });
    }
  }, [messages, currentUserId, targetUserId, targetUser]);

  const handleReactToMessage = (messageId: number, emoji: string | null) => {
    const socket = (window as any).chatSocket;
    const msg = messages.find((m) => m.id === messageId);
    if (!msg || !emoji) return;

    const userAlreadyReacted = msg.reactions?.some(
      (r) => r.user.id === currentUserId && r.emoji === emoji
    );

    if (userAlreadyReacted) {
      socket?.emit("removeReaction", {
        messageId,
        userId: currentUserId,
        emoji,
      });
    } else {
      socket?.emit("reactToMessage", {
        messageId,
        userId: currentUserId,
        emoji,
      });
    }
  };

  const handleDeleteMessageForMe = async (messageId: number) => {
    try {
      await messageService.deleteMessageForMe(messageId);
      removeMessageById(messageId);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleForwardMessage = (messageId: number) => {
    setForwardMessageId(messageId);
    setShowForwardModal(true);
  };

  const handleUnblock = async () => {
    try {
      await messageService.unblockUser(targetUserId);
      setIsBlocked(false);
      setBlockedBy(null);
    } catch (error) {
      console.error("Lỗi khi bỏ chặn:", error);
    }
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-[#f0f2f5] dark:bg-[#18191a]">
      {/* Header */}
      <div className="flex shrink-0 items-center gap-2 border-b border-gray-200 bg-white px-2 py-2 shadow-sm dark:border-dark-border dark:bg-dark-card md:px-4 md:py-3">
        {onBack && (
          <button
            className="ui-icon-btn md:hidden"
            onClick={onBack}
            aria-label="Quay lại"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M15 19l-7-7 7-7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
        <div className="flex min-w-0 w-full items-center justify-between gap-3">
          <Link
            href={`/trang-ca-nhan/${targetUser?.id ?? targetUserId}`}
            className="flex min-w-0 flex-1 items-center gap-2"
          >
            <div className="relative shrink-0">
              <img
                src={targetUser?.avatar_url || "/default-avatar.png"}
                className="h-10 w-10 rounded-full object-cover ring-2 ring-white dark:ring-dark-hover"
                alt="avatar"
              />
              {isTargetOnline && (
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#31a24c] border-2 border-[#f0f2f5] dark:border-[#3a3b3c] rounded-full"></span>
              )}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-base text-[#050505] dark:text-[#e4e6eb] truncate">
                {`${targetUser?.first_name ?? ""} ${
                  targetUser?.last_name ?? ""
                }` || "Đối phương"}
              </span>
              <span className="text-xs text-[#65676b] dark:text-[#b0b3b8] truncate">
                {isTargetOnline
                  ? "Đang hoạt động"
                  : lastSeen
                  ? formatLastSeen(lastSeen)
                  : "Ngoại tuyến"}
              </span>
            </div>
          </Link>
          <div className="flex gap-1 sm:gap-2">
            <button
              onClick={() => onStartCall?.("audio")}
              aria-label="Gọi thoại"
              className="ui-icon-btn text-blue-600 dark:text-blue-400"
            >
              <Phone size={20} />
            </button>
            <button
              onClick={() => onStartCall?.("video")}
              aria-label="Gọi video"
              className="ui-icon-btn text-blue-600 dark:text-blue-400"
            >
              <Video size={20} />
            </button>
          </div>
        </div>
      </div>
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* Messages */}
        <div
          ref={messagesContainerRef}
          className="app-scrollbar min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain bg-[#f0f2f5] px-3 py-3 dark:bg-dark-bg md:space-y-2 md:px-5 md:py-4"
        >
          {loading && (
            <div className="text-[#65676b] dark:text-[#b0b3b8] text-center">
              Đang tải...
            </div>
          )}
          {loadingMore && (
            <div className="flex justify-center py-2">
              <Loader />
            </div>
          )}
          {showScrollToBottom && (
            <button
              onClick={scrollToBottom}
              className="fixed left-1/2 transform -translate-x-1/2 bottom-24 z-50 bg-[#0084ff] hover:bg-[#006adc] text-white rounded-full shadow-lg flex items-center justify-center w-10 h-10"
              aria-label="Cuộn xuống cuối"
            >
              <ArrowDown size={20} />
            </button>
          )}
          {uniqueMessages.map((msg, idx) => {
            const isMe = msg.sender.id === currentUserId;
            const isLastSentByMe = msg.id === lastSentByMe?.id;
            const wasRead = msg.is_read;
            const sentAt = (msg as any).sent_at || msg.createdAt;

            return (
              <div
                key={msg.id || idx}
                className={`flex w-full min-w-0 ${
                  isMe ? "justify-end" : "justify-start"
                } py-0.5 md:py-1`}
                onMouseEnter={() => setHoveredMsgId(msg.id)}
                onMouseLeave={() => setHoveredMsgId(null)}
              >
                <div
                  className={`flex w-full min-w-0 ${
                    isMe ? "justify-end" : "justify-start"
                  } w-full`}
                >
                  <div
                    className={`flex min-w-0 ${
                      isMe ? "flex-row-reverse" : "flex-row"
                    } max-w-[92%] items-end gap-1 md:max-w-[80%] md:gap-2`}
                  >
                    {!isMe && (
                      <img
                        className="rounded-full w-7 h-7 md:w-8 md:h-8 object-cover mt-1"
                        src={(msg.sender as any).avatar_url}
                        alt="avatar"
                      />
                    )}
                    <div className="flex min-w-0 max-w-full flex-col items-start">
                      <div
                        className={`flex min-w-0 max-w-full items-end ${
                          isMe ? "flex-row-reverse" : "flex-row"
                        } gap-1`}
                      >
                        <div className="relative w-fit min-w-0 max-w-full">
                          <div
                            className={`flex min-h-10 min-w-0 max-w-full cursor-pointer items-center break-words px-4 py-3 text-[15px] leading-5 md:px-5 ${
                              isMe
                                ? "bg-blue-600 text-white shadow-sm"
                                : "bg-white text-gray-900 shadow-sm dark:bg-dark-hover dark:text-[#e4e6eb]"
                            }`}
                            style={{
                              borderRadius: "22px",
                            }}
                            onClick={() =>
                              setShowTime((prev) => ({
                                ...prev,
                                [msg.id]: !prev[msg.id],
                              }))
                            }
                          >
                            {(msg as any).is_revoked ? (
                              <i className="text-xs italic text-gray-400 dark:text-[#b0b3b8]">
                                Tin nhắn đã được thu hồi
                              </i>
                            ) : msg.content?.startsWith("Cuộc gọi") ? (
                              <div
                                className="flex items-center gap-2"
                                onClick={() =>
                                  onStartCall?.(
                                    msg.content.includes("video")
                                      ? "video"
                                      : "audio"
                                  )
                                }
                              >
                                {msg.content.includes("video") ? (
                                  <Video
                                    size={20}
                                    className={
                                      isMe
                                        ? "text-white dark:text-[#e4e6eb]"
                                        : "text-[#050505] dark:text-[#e4e6eb]"
                                    }
                                  />
                                ) : (
                                  <Phone
                                    size={20}
                                    className={
                                      isMe
                                        ? "text-white dark:text-[#e4e6eb]"
                                        : "text-[#050505] dark:text-[#e4e6eb]"
                                    }
                                  />
                                )}
                                <span>{msg.content}</span>
                              </div>
                            ) : (
                              <span className="min-w-0 max-w-full whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                                {msg.content}
                              </span>
                            )}
                          </div>
                          {msg.reactions && msg.reactions.length > 0 && (
                            <div
                              onClick={() => setViewingReactionsMsg(msg.id)}
                              className="absolute -bottom-2 -right-2 flex cursor-pointer items-center rounded-full border border-gray-200 bg-white px-1.5 py-0.5 text-sm shadow-sm dark:border-dark-border dark:bg-dark-hover"
                            >
                              {Object.entries(
                                msg.reactions.reduce(
                                  (acc: Record<string, number>, r) => {
                                    acc[r.emoji] = (acc[r.emoji] || 0) + 1;
                                    return acc;
                                  },
                                  {}
                                )
                              ).map(([emoji, count]) => (
                                <span key={emoji} className="mx-0.5">
                                  {emoji}
                                  {count > 1 && (
                                    <span className="ml-0.5 text-xs">
                                      {count}
                                    </span>
                                  )}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        {hoveredMsgId === msg.id &&
                          !(msg as any).is_revoked &&
                          !msg.content?.startsWith("Cuộc gọi") && (
                            <div
                              className={`flex items-center gap-1 self-stretch ${
                                isMe ? "flex-row-reverse" : ""
                              }`}
                            >
                              <div
                                className="text-[#65676b] dark:text-[#b0b3b8] hover:text-[#0084ff] cursor-pointer relative"
                                onClick={() =>
                                  setOpenedReactionMsgId((prev) =>
                                    prev === msg.id ? null : msg.id
                                  )
                                }
                              >
                                <Laugh size={18} />
                                {openedReactionMsgId === msg.id && (
                                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-white dark:bg-[#3a3b3c] border border-gray-200 dark:border-[#4a4b4c] rounded-full shadow z-50 flex space-x-1">
                                    {reactionEmojis.map((emoji) => (
                                      <button
                                        key={emoji}
                                        onClick={() => {
                                          handleReactToMessage(msg.id, emoji);
                                          setOpenedReactionMsgId(null);
                                        }}
                                        className="text-lg hover:scale-110 transition-transform"
                                      >
                                        {emoji}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                              <div className="relative flex items-center">
                                <button
                                  className="text-[#65676b] dark:text-[#b0b3b8] hover:text-[#0084ff]"
                                  onClick={() =>
                                    setOpenedOptionsMsgId((prev) =>
                                      prev === msg.id ? null : msg.id
                                    )
                                  }
                                >
                                  <EllipsisVertical size={18} />
                                </button>
                                {openedOptionsMsgId === msg.id && (
                                  <div
                                    ref={dropdownRef}
                                    className="absolute bottom-full right-0 mb-1 bg-white dark:bg-[#3a3b3c] border border-gray-200 dark:border-[#4a4b4c] rounded-lg shadow-md py-1 z-30 min-w-[140px]"
                                  >
                                    {isMe && (
                                      <button
                                        className="block w-full text-left text-sm px-4 py-2 text-[#050505] dark:text-[#e4e6eb] hover:bg-gray-100 dark:hover:bg-[#4a4b4c]"
                                        onClick={() => {
                                          const socket = (window as any)
                                            .chatSocket;
                                          socket?.emit("revokeMessage", {
                                            messageId: msg.id,
                                          });
                                          setOpenedOptionsMsgId(null);
                                        }}
                                      >
                                        Thu hồi
                                      </button>
                                    )}
                                    <button
                                      className="block w-full text-left text-sm px-4 py-2 text-[#050505] dark:text-[#e4e6eb] hover:bg-gray-100 dark:hover:bg-[#4a4b4c]"
                                      onClick={() => {
                                        handleForwardMessage(msg.id);
                                        setOpenedOptionsMsgId(null);
                                      }}
                                    >
                                      Chuyển tiếp
                                    </button>
                                    <button
                                      className="block w-full text-left text-sm px-4 py-2 text-[#050505] dark:text-[#e4e6eb] hover:bg-gray-100 dark:hover:bg-[#4a4b4c]"
                                      onClick={() => {
                                        navigator.clipboard.writeText(
                                          msg.content
                                        );
                                        setOpenedOptionsMsgId(null);
                                      }}
                                    >
                                      Sao chép
                                    </button>
                                    <button
                                      className="block w-full text-left text-sm px-4 py-2 text-[#ff3b30] hover:bg-red-50 dark:hover:bg-[#4a4b4c]"
                                      onClick={() => {
                                        handleDeleteMessageForMe(msg.id);
                                        setOpenedOptionsMsgId(null);
                                      }}
                                    >
                                      Xóa ở phía tôi
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                      </div>
                      {showTime[msg.id] && (
                        <div className="text-[10px] text-[#65676b] dark:text-[#b0b3b8] mt-0.5 md:mt-1">
                          {sentAt && formatRelativeTime(sentAt)}
                        </div>
                      )}
                      {isMe && isLastSentByMe && wasRead && (
                        <div className="text-[10px] text-[#0084ff] mt-0.5 md:mt-1">
                          Đã xem
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* Reaction Modal */}
      {viewingReactionsMsg !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/20"
            onClick={() => setViewingReactionsMsg(null)}
          />
          <div className="relative bg-white dark:bg-[#3a3b3c] rounded-xl w-[95%] max-w-md max-h-[80vh] overflow-y-auto p-4 shadow-lg">
            <div className="flex justify-between items-center border-b border-gray-200 dark:border-[#4a4b4c] pb-2 mb-3">
              <h2 className="text-base font-semibold text-[#050505] dark:text-[#e4e6eb]">
                Cảm xúc về tin nhắn
              </h2>
              <button
                onClick={() => setViewingReactionsMsg(null)}
                className="text-[#65676b] dark:text-[#b0b3b8] hover:text-[#ff3b30] text-lg"
              >
                ×
              </button>
            </div>
            {(() => {
              const msg = messages.find((m) => m.id === viewingReactionsMsg);
              if (!msg) return null;

              const grouped = msg.reactions.reduce(
                (acc: Record<string, any[]>, r) => {
                  if (!acc[r.emoji]) acc[r.emoji] = [];
                  acc[r.emoji].push(r);
                  return acc;
                },
                {}
              );

              return (
                <>
                  {Object.entries(grouped).map(([emoji, users]) => (
                    <div key={emoji} className="mb-3">
                      <div className="font-medium text-sm mb-2 text-[#65676b] dark:text-[#b0b3b8]">
                        {emoji} {users.length}
                      </div>
                      <div className="space-y-1">
                        {users.map(({ user }) => (
                          <div
                            key={user.id}
                            onClick={() => {
                              const socket = (window as any).chatSocket;
                              socket?.emit("removeReaction", {
                                messageId: msg.id,
                                userId: user.id,
                                emoji,
                              });
                              if (user.id === currentUserId) {
                                setViewingReactionsMsg(null);
                              }
                            }}
                            className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-[#4a4b4c] cursor-pointer"
                          >
                            <div className="flex items-center gap-2 overflow-hidden">
                              <img
                                src={user.avatar_url || "/default-avatar.png"}
                                alt="avatar"
                                className="w-6 h-6 rounded-full object-cover"
                              />
                              <div className="flex flex-col overflow-hidden">
                                <span className="text-sm text-[#050505] dark:text-[#e4e6eb] truncate">
                                  {user.first_name} {user.last_name}
                                </span>
                                {user.id === currentUserId && (
                                  <span className="text-xs text-[#65676b] dark:text-[#b0b3b8]">
                                    Nhấp để gỡ
                                  </span>
                                )}
                              </div>
                            </div>
                            <span className="text-lg">{emoji}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Forward Modal */}
      {showForwardModal && (
        <ForwardFriendsModal
          visible={showForwardModal}
          onSelect={(friendId) => {
            if (!forwardMessageId) return;
            const socket = (window as any).chatSocket;
            socket?.emit("forwardMessage", {
              originalMessageId: forwardMessageId,
              newReceiverId: friendId,
            });
            toast.success("Đã chuyển tiếp tin nhắn.");
            setShowForwardModal(false);
            setForwardMessageId(null);
          }}
          onClose={() => {
            setShowForwardModal(false);
            setForwardMessageId(null);
          }}
        />
      )}
      {isBlocked ? (
        <div className="shrink-0 border-t border-gray-200 bg-white p-3 text-center text-gray-500 dark:border-dark-border dark:bg-dark-card dark:text-white md:p-4">
          {blockedBy === currentUserId ? (
            <>
              <p>Bạn đã chặn người này. Không thể gửi tin nhắn.</p>
              <button
                onClick={handleUnblock}
                className="mt-2 px-4 py-1 bg-gray-200 dark:bg-gray-600 rounded hover:bg-gray-300"
              >
                Bỏ chặn
              </button>
            </>
          ) : (
            <p>Bạn đã bị chặn. Không thể gửi tin nhắn.</p>
          )}
        </div>
      ) : (
        <div className="flex shrink-0 items-center border-t border-gray-200 bg-white p-2 dark:border-dark-border dark:bg-dark-card md:p-3">
          <MessageInput
            input={input}
            setInput={setInput}
            handleSend={handleSend}
            handleInputKeyDown={handleInputKeyDown}
            disabled={!input.trim()}
          />
        </div>
      )}
    </div>
  );
}
