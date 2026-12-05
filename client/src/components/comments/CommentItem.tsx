'use client';

import { useMemo, useState, useRef, useEffect } from 'react';
import ReactionButtonForComment from './ReactionButtonForComment';
import type { ReactionType } from '@/types/post';
import ReactionListModal from '../posts/ReactionListModal';
import Link from 'next/link';
import { notificationService } from '@/services/notificationService';
import { useUserStore } from '@/stores/userStore';
import { ConfirmDelete } from '../common/ui/ConfirmDelete';
import TextareaAutosize from 'react-textarea-autosize';
import { toast } from 'sonner';
import { useEmojiPicker } from '@/hooks/useEmojiPicker';
import { Laugh, SendHorizontal } from 'lucide-react';
import EmojiPickerComponent from '../common/ui/EmojiPickerComponent';
import { formatRelativeTime } from '@/utils/formatRelativeTime';

const reactionIcons: Record<ReactionType, string> = {
    like: '/reactions/like.svg',
    love: '/reactions/love.svg',
    haha: '/reactions/haha.svg',
    wow: '/reactions/wow.svg',
    sad: '/reactions/sad.svg',
    angry: '/reactions/angry.svg',
};

const reactionOrder: ReactionType[] = ['like', 'love', 'haha', 'wow', 'sad', 'angry'];

export default function CommentItem({
    comment,
    currentUserId,
    postId,
    cmtOwnerId,
    onReply,
    postOwnerId,
    fullNamePostOwner,
    onDelete,
    parentIdOfParent,
    reactComment, // thêm prop này
}: {
    comment: any;
    currentUserId: number;
    postId: number;
    cmtOwnerId: number;
    onReply: (parentId: number, content: string) => void;
    postOwnerId: number;
    fullNamePostOwner: string;
    onDelete: (commentId: number) => void;
    parentIdOfParent: number;
    reactComment: (commentId: number, userId: number, type: ReactionType | null) => void; // thêm kiểu
}) {
    const [showReplies, setShowReplies] = useState(false);
    const [replyContent, setReplyContent] = useState('');
    const [reactions, setReactions] = useState<any[]>(comment.reactions || []);
    const [showReactionList, setShowReactionList] = useState(false);
    const isLevelTwo = comment.parent !== null;
    const currentUser = useUserStore(state => state.user);
    const replyInputRef = useRef<HTMLTextAreaElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null!);

    const { showEmojiPicker, setShowEmojiPicker, emojiPickerRef, handleEmojiSelect } = useEmojiPicker(
        (emoji: string) => setReplyContent(replyContent + emoji),
        buttonRef
    );

    useEffect(() => {
        if (showReplies) {
            replyInputRef.current?.focus();
        }
    }, [showReplies]);

    // Đồng bộ reactions khi prop comment.reactions thay đổi (ví dụ realtime update)
    useEffect(() => {
        setReactions(comment.reactions || []);
    }, [comment.reactions]);

    if (!currentUser) return null;

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleReply();
        }
    };

    const handleReply = () => {
        if (!replyContent.trim()) return;

        onReply(parentIdOfParent, replyContent);

        if (postOwnerId !== cmtOwnerId) {
            notificationService.sendNotification(
                cmtOwnerId,
                `${currentUser.first_name} ${currentUser.last_name} trả lời bình luận của bạn về bài viết của ${fullNamePostOwner}`,
                `/bai-viet/${postId}`,
                `${currentUser.avatar_url}`
            );
        }

        setReplyContent('');
        setShowReplies(true);
        setShowEmojiPicker(false);
    };

    const currentUserReaction = reactions.find(
        (r: any) => r.user?.id === currentUserId
    )?.type || null;

    const { topReactions, totalReactions } = useMemo(() => {
        const counts: Record<ReactionType, number> = {
            like: 0, love: 0, haha: 0, wow: 0, sad: 0, angry: 0,
        };

        reactions.forEach((r: { type: ReactionType }) => {
            if (r.type in counts) counts[r.type]++;
        });

        const sorted = reactionOrder
            .map(type => ({ type, count: counts[type] }))
            .filter(r => r.count > 0)
            .sort((a, b) => b.count - a.count)
            .slice(0, 3);

        return {
            topReactions: sorted,
            totalReactions: reactions.length,
        };
    }, [reactions]);

    const handleReplyButtonClick = () => {
        if (!showReplies) {
            setShowReplies(true);
        }
    };

    return (
        <article className="rounded-2xl bg-gray-50 p-3 sm:p-4 dark:bg-dark-hover/70">
            <div className="flex items-start gap-3">
                <Link href={`/trang-ca-nhan/${comment.user.id}`}>
                    <img
                        src={comment.user.avatar_url}
                        alt="avatar"
                        className="h-10 w-10 rounded-full object-cover ring-2 ring-white dark:ring-dark-card"
                    />
                </Link>
                <div className="min-w-0 flex-1">
                    <div className="inline-block max-w-full rounded-2xl bg-white px-3 py-2 shadow-sm dark:bg-dark-card">
                        <Link href={`/trang-ca-nhan/${comment.user.id}`} className="text-sm font-semibold text-gray-900 hover:underline dark:text-white">
                            {comment.user.first_name} {comment.user.last_name}
                        </Link>
                        <p className="mt-0.5 whitespace-pre-wrap break-words text-sm leading-5 text-gray-800 dark:text-gray-200">
                            {comment.content}
                        </p>
                    </div>

                    {totalReactions > 0 && (
                        <div
                            className="mt-1 flex cursor-pointer items-center gap-1 hover:underline"
                            onClick={() => setShowReactionList(true)}
                        >
                            {topReactions.map(r => (
                                <img
                                    key={r.type}
                                    src={reactionIcons[r.type]}
                                    alt={r.type}
                                    className="w-4 h-4"
                                />
                            ))}
                            <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                                {totalReactions}
                            </span>
                        </div>
                    )}

                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <ReactionButtonForComment
                            commentId={comment.id}
                            initialReaction={currentUserReaction}
                            initialReactions={reactions}
                            onReactionsUpdated={setReactions}
                            reactComment={reactComment} // Truyền hàm reactComment
                        />

                        <button
                            onClick={handleReplyButtonClick}
                            type="button"
                            className="ui-btn ui-btn-ghost min-h-8 rounded-lg px-2 text-xs"
                        >
                            Trả lời
                        </button>

                        {comment.user.id === currentUserId && (
                            <button
                                onClick={() => {
                                    ConfirmDelete({
                                        title: 'Xác nhận xoá bình luận?',
                                        description: 'Bình luận này sẽ bị xoá vĩnh viễn.',
                                        onConfirm: async () => {
                                            await onDelete(comment.id);
                                            toast.success("Xoá bình luận thành công");
                                        },
                                        confirmText: 'Xoá',
                                        cancelText: 'Huỷ',
                                    });
                                }}
                                type="button"
                                className="ui-btn ui-btn-ghost min-h-8 rounded-lg px-2 text-xs hover:text-red-600 dark:hover:text-red-400"
                            >
                                Xoá
                            </button>
                        )}

                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            {formatRelativeTime(comment.created_at)}
                        </p>
                    </div>
                </div>
            </div>

            {showReplies && (
                <div className="relative ml-2 mt-3 flex items-center gap-2 sm:ml-12">
                    <TextareaAutosize
                        ref={replyInputRef}
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Viết phản hồi..."
                        minRows={1}
                        maxRows={3}
                        className="max-h-24 min-w-0 flex-1 resize-none overflow-y-auto rounded-2xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-900 outline-none placeholder:text-gray-500 focus:border-blue-400 dark:border-dark-border dark:bg-dark-card dark:text-white dark:placeholder:text-gray-400"
                    />
                    <button
                        type="button"
                        ref={buttonRef}
                        onClick={() => setShowEmojiPicker((prev) => !prev)}
                        aria-label="Chọn emoji"
                        className="ui-icon-btn h-9 w-9 shrink-0"
                    >
                        <Laugh size={20} />
                    </button>
                    <EmojiPickerComponent
                        show={showEmojiPicker}
                        onEmojiSelect={handleEmojiSelect}
                        emojiPickerRef={emojiPickerRef}
                    />
                    <button
                        type="button"
                        onClick={handleReply}
                        disabled={!replyContent.trim()}
                        aria-label="Gửi trả lời"
                        className="ui-icon-btn ui-icon-btn-primary h-9 w-9 shrink-0 disabled:bg-gray-200 disabled:text-gray-400 dark:disabled:bg-dark-card"
                    >
                        <SendHorizontal size={20} />
                    </button>
                </div>
            )}

            {comment.replies?.length > 0 && (
                <div className="ml-3 mt-4 space-y-3 border-l-2 border-gray-200 pl-3 dark:border-dark-border sm:ml-8 sm:pl-4">
                    {comment.replies.map((reply: any) => (
                        <CommentItem
                            key={reply.id}
                            comment={reply}
                            currentUserId={currentUserId}
                            postId={postId}
                            cmtOwnerId={reply.user.id}
                            onReply={onReply}
                            postOwnerId={postOwnerId}
                            fullNamePostOwner={fullNamePostOwner}
                            onDelete={onDelete}
                            parentIdOfParent={comment.id}
                            reactComment={reactComment} // truyền tiếp reactComment cho reply
                        />
                    ))}
                </div>
            )}

            {showReactionList && (
                <ReactionListModal
                    users={reactions
                        .filter(r => r.user)
                        .map(r => ({
                            id: r.user.id,
                            first_name: r.user.first_name,
                            last_name: r.user.last_name,
                            avatar_url: r.user.avatar_url,
                            type: r.type,
                        }))}
                    onClose={() => setShowReactionList(false)}
                />
            )}
        </article>
    );
}
