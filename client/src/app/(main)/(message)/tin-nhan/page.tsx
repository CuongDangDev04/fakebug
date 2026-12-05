'use client'

import { useEffect } from "react"
import { MessageCircleMore } from "lucide-react"

export default function ChatDefaultPage() {
  useEffect(() => {
    document.title = "Tin nhắn"
  }, [])
  return (
    <div className="flex h-full flex-1 items-center justify-center bg-[#f7f8fa] p-6 dark:bg-dark-bg">
      <div className="max-w-sm text-center">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300">
          <MessageCircleMore size={36} strokeWidth={1.8} />
        </div>
        <h2 className="mb-2 text-xl font-bold tracking-tight text-gray-900 dark:text-white">
          Tin nhắn của bạn
        </h2>
        <p className="text-sm leading-6 text-gray-500 dark:text-dark-text-secondary">
          Hãy chọn một cuộc trò chuyện.
        </p>
      </div>
    </div>
  )
}
