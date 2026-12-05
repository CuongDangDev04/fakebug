import { useRef } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import { Laugh, SendHorizontal } from 'lucide-react';
import { useEmojiPicker } from '@/hooks/useEmojiPicker';
import EmojiPickerComponent from '../common/ui/EmojiPickerComponent';

interface MessageInputProps {
    input: string;
    setInput: (value: string) => void;
    handleSend: () => void;
    handleInputKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
    disabled: boolean;
}

const MessageInput = ({ input, setInput, handleSend, handleInputKeyDown, disabled }: MessageInputProps) => {
    const buttonRef = useRef<HTMLButtonElement>(null!);
    const { showEmojiPicker, setShowEmojiPicker, emojiPickerRef, handleEmojiSelect } = useEmojiPicker(
        (emoji: string) => setInput(input + emoji),
        buttonRef
    );

    return (
        <div style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
            className="relative flex w-full flex-1 items-end gap-2 bg-white dark:bg-dark-card">
            <TextareaAutosize
                rows={1}
                aria-label="Nhập tin nhắn"
                className="max-h-28 min-w-0 flex-1 resize-none overflow-y-auto rounded-2xl border border-gray-200 bg-gray-100 px-4 py-2.5 text-sm leading-6 text-gray-900 outline-none placeholder:text-gray-500 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:border-dark-border dark:bg-dark-bg dark:text-gray-100 dark:placeholder:text-gray-400 dark:focus:ring-blue-950"
                style={{ lineHeight: '1.5rem' }}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Nhập tin nhắn..."
            />
            <button
                type="button"
                ref={buttonRef}
                onClick={() => setShowEmojiPicker((prev) => !prev)}
                aria-label="Chọn emoji"
                className="ui-icon-btn h-10 w-10 shrink-0"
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
                aria-label="Gửi tin nhắn"
                className="ui-icon-btn ui-icon-btn-primary h-10 w-10 shrink-0 disabled:bg-gray-200 disabled:text-gray-400 dark:disabled:bg-dark-hover"
                onClick={handleSend}
                disabled={disabled}
            >
                <SendHorizontal size={20} />
            </button>
        </div>
    );
};

export default MessageInput;