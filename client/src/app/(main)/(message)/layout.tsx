'use client'

import { useState, useEffect } from "react"
import ChatSidebar from "@/components/messages/ChatSidebar"
import ChatBox from "@/components/messages/ChatBox"
import { usePathname } from "next/navigation"
import { useUserStore } from "@/stores/userStore"
import { useCallStore } from "@/stores/useCallStore"

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  // Lấy userId từ URL, ví dụ: /tin-nhan/123
  const match = pathname?.match(/\/tin-nhan\/(\d+)/)
  const targetUserId = match ? parseInt(match[1]) : null

  const currentuserId = useUserStore((state) => state.user?.id)
  const currentUserId = Number(currentuserId)

  const [chattingUserId, setChattingUserId] = useState<number | null>(null)

  // Tự động set user đang chat khi vào đường dẫn cụ thể
  useEffect(() => {
    if (targetUserId) {
      setChattingUserId(targetUserId)
    }
  }, [targetUserId])

  if (!currentUserId) return null

  return (
    <div className="relative flex h-full min-h-0 w-full overflow-hidden">
      {/* Sidebar desktop */}
      <div className="hidden h-full min-h-0 w-80 shrink-0 border-r border-gray-200 dark:border-dark-border md:block">
        <ChatSidebar
          onSelectUser={(userId) => setChattingUserId(userId)}
        />
      </div>

      {/* Sidebar mobile */}
      {chattingUserId === null && (
        <div className="fixed inset-x-0 bottom-0 top-14 z-40 md:hidden">
          <div className="absolute inset-0 bg-black bg-opacity-40" />
          <ChatSidebar
            mobileOpen={true}
            onSelectUser={(userId) => setChattingUserId(userId)}
          />
        </div>
      )}

      {/* Nếu không có người đang chat, hiển thị nội dung page.tsx */}
      {chattingUserId === null && targetUserId === null && (
        <div className="flex min-h-0 min-w-0 flex-1 items-center justify-center">
          {children}
        </div>
      )}

      {/* ChatBox */}
      {(chattingUserId !== null || targetUserId !== null) && (
        <div className={`h-full min-h-0 min-w-0 flex-1 ${chattingUserId === null && 'hidden md:block'}`}>
          <ChatBox
            key={chattingUserId || targetUserId}
            currentUserId={currentUserId}
            targetUserId={chattingUserId || targetUserId!}
            onStartCall={(type) => {
              const socket = (window as any).callSocket
              const callId = Date.now()
              socket?.emit('start-call', {
                callerId: currentUserId,
                receiverId: chattingUserId || targetUserId,
                callType: type,
                callId,
              })
              useCallStore.getState().startCalling(callId, type, chattingUserId || targetUserId!)
            }}
            onBack={() => {
              setChattingUserId(null) // Quay lại Sidebar trên mobile
            }}
          />
        </div>
      )}
    </div>
  )

}
