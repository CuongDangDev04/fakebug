"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ConversationItem from "./ConversationItem";
import { messageService } from "@/services/messageService";
import { useFriendMessagesStore } from "@/stores/friendMessagesStore";
import { useEffect, useState, useCallback } from "react";
import SidebarSkeleton from "../skeleton/SidebarSkeleton";
import { userService } from "@/services/userService";
import { ConfirmDelete } from "../common/ui/ConfirmDelete";
import { useRouter } from "next/navigation";

export default function ChatSidebar({
  mobileOpen = true,
  onClose,
  onSelectUser,
}: {
  mobileOpen?: boolean;
  onClose?: () => void;
  onSelectUser?: (userId: number) => void;
}) {
  const router = useRouter();
  const { friends, setFriends, updateMessage, markAsRead } =
    useFriendMessagesStore();
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const fetchFriendsMessages = async () => {
    setIsLoading(true);
    const res = await messageService.getFriendMessages();
    setFriends(res?.friends || []);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchFriendsMessages();
  }, []);

  useEffect(() => {
    const socket = (window as any).chatSocket;
    if (!socket) return;

    const handleNewMessage = (msg: any) => {
      updateMessage(msg);
    };

    const handleMessageRead = (data: { friendId: number }) => {
      markAsRead(data.friendId);
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("message-read", handleMessageRead);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("message-read", handleMessageRead);
    };
  }, [updateMessage, markAsRead]);

  const handleDeleteConversation = async (friendId: number) => {
    ConfirmDelete({
      title: "Xác nhận xoá cuộc trò chuyện",
      description: `Bạn có chắc chắn muốn xoá cuộc trò chuyện này?`,
      confirmText: "Xoá",
      cancelText: "Huỷ",
      async onConfirm() {
        try {
          await messageService.deleteConversation(friendId);
          await fetchFriendsMessages();
        } catch (error) {
          console.error("Lỗi khi xoá cuộc trò chuyện:", error);
        }
      },
    });
  };

  const handleSearchChange = useCallback(async (value: string) => {
    setSearch(value);

    if (!value.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    try {
      const res = await userService.searchUsers(value.trim(), 1, 20);
      setSearchResults(res.data || []);
    } catch (error) {
      console.error("Lỗi khi tìm kiếm user:", error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const listToShow = search.trim() ? searchResults : friends;
  const totalUnread = friends.reduce((sum, f) => sum + (f.unreadCount ?? 0), 0);

  return (
    <div
      className={`
        fixed inset-x-0 bottom-0 top-14 z-40 flex h-auto min-h-0 w-full flex-col bg-white dark:bg-dark-card
        md:static md:h-full md:w-full md:max-w-none
        transition-transform duration-300
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0
        border-r border-gray-200 shadow-xl dark:border-dark-border md:shadow-none
      `}
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-gray-100 p-5 dark:border-dark-border">
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-dark-hover dark:text-dark-text-secondary dark:hover:bg-dark-active"
          >
            <ArrowLeft size={20} />
          </Link>
          <span className="flex items-center gap-2 text-xl font-bold tracking-tight text-gray-900 dark:text-dark-text-primary">
            Đoạn chat
            {totalUnread > 0 && (
              <span className="min-w-5 rounded-full bg-red-500 px-2 py-0.5 text-center text-xs font-bold leading-[18px] text-white">
                {totalUnread}
              </span>
            )}
          </span>
        </div>
      </div>

      {/* Search */}
      <div className="shrink-0 bg-white p-3 dark:bg-dark-card">
        <div className="flex items-center rounded-full bg-gray-100 px-4 py-2.5 dark:bg-dark-bg">
          <svg
            className="w-4 h-4 text-gray-500 mr-2"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-500 dark:text-dark-text-primary dark:placeholder:text-dark-text-secondary"
            placeholder="Tìm kiếm trên Chat"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>
      </div>

      {/* Danh sách chat */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {isLoading || isSearching ? (
          <SidebarSkeleton />
        ) : (
          <>
            {listToShow.length === 0 ? (
              <div className="text-center text-gray-400 dark:text-dark-text-secondary mt-8">
                Không có hội thoại nào
              </div>
            ) : (
              listToShow.map((fm) => {
                let friendId = fm.friendId ?? fm.id;
                let friendName =
                  "first_name" in fm
                    ? `${fm.first_name} ${fm.last_name}`.trim()
                    : fm.friendName;

                const data = {
                  friendId,
                  friendName,
                  avatar_url: fm.avatar_url || "",
                  content: fm.content || "",
                  sent_at: fm.sent_at || null,
                  unreadCount: fm.unreadCount ?? 0,
                } as any

                return (
                  <ConversationItem
                    key={friendId}
                    fm={data}
                    onClick={() => {
                      router.push(`/tin-nhan/${friendId}`);
                      onSelectUser?.(friendId);
                      onClose?.();
                    }}
                    onDeleteConversation={() =>
                      handleDeleteConversation(friendId)
                    }
                  />
                );
              })
            )}
          </>
        )}
      </div>
    </div>
  );
}
