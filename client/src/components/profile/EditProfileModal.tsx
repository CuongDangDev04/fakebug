'use client'

import { useState } from 'react'
import EditProfileForm from './EditProfileForm'
import type { UpdateUserProfilePayload } from '@/types/user'
import { UserRoundPen } from 'lucide-react'

interface Props {
    initialData: UpdateUserProfilePayload
    onUpdated?: () => void
}

export default function EditProfileModal({ initialData, onUpdated }: Props) {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <>
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="ui-btn ui-btn-secondary mt-2"
            >
                <UserRoundPen className="w-4 h-4" />
                <span>Chỉnh sửa thông tin cá nhân</span>
            </button>


            {/* Modal backdrop */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    {/* Modal content */}
                    <div className="bg-white dark:bg-dark-card rounded-xl p-6 max-w-xl w-full shadow-lg relative animate-fadeIn">
                        {/* Nút đóng modal */}
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            aria-label="Đóng"
                            className="ui-icon-btn absolute right-3 top-3"
                        >
                            ×
                        </button>

                        <EditProfileForm
                            initialData={initialData}
                            onUpdated={() => {
                                setIsOpen(false)
                                onUpdated?.()
                            }}
                        />
                    </div>
                </div>
            )}
        </>
    )
}
