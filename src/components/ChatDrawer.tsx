import { ArrowRight, Send, X } from 'lucide-react';
import { useState } from 'react';
import type { ChatMessage, Product, User } from '../types';
import { formatCurrency } from '../utils/storeLogic';

interface ChatDrawerProps {
  open: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  activeProduct: Product | null;
  user: User | null;
  onSendMessage: (text: string, product: Product | null) => Promise<void>;
  onProceedToCheckout: () => void;
}

export function ChatDrawer({
  open,
  onClose,
  messages,
  activeProduct,
  user,
  onSendMessage,
  onProceedToCheckout,
}: ChatDrawerProps) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || sending) return;
    setSending(true);
    try {
      await onSendMessage(trimmed, activeProduct);
      setDraft('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="store-chat-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
    >
      <div className="w-full max-w-md bg-white h-full border-l border-[#E4E1DA] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E4E1DA] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span
              className="w-9 h-9 rounded-md bg-[#F2F0EC] flex items-center justify-center text-lg"
              aria-hidden="true"
            >
              🏪
            </span>
            <div>
              <h2
                id="store-chat-title"
                className="text-sm font-semibold text-[#171715]"
              >
                Store Purchase Chat
              </h2>
              <p className="text-xs text-[#73716A]">
                Direct message with Kanso Goods
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close purchase chat"
            className="p-2 rounded-md text-[#575651] hover:bg-[#F2F0EC] hover:text-[#171715] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Active Item Context */}
        {activeProduct && (
          <div className="px-5 py-3 bg-[#F9F8F6] border-b border-[#E4E1DA] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-9 h-9 rounded bg-white border border-[#E4E1DA] flex items-center justify-center text-lg shrink-0"
                aria-hidden="true"
              >
                {activeProduct.emoji}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#171715] truncate">
                  {activeProduct.title}
                </p>
                <p className="text-xs font-mono text-[#575651] tabular-nums">
                  {formatCurrency(activeProduct.price)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onProceedToCheckout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#171715] text-[#F9F8F6] text-xs font-medium hover:bg-[#2E2E2A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Checkout</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Message List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <span className="text-3xl mb-2" aria-hidden="true">
                💬
              </span>
              <p className="text-sm font-medium text-[#171715]">
                No messages yet
              </p>
              <p className="mt-1 text-xs text-[#73716A] leading-relaxed max-w-xs">
                Send a message below to ask the store about this item, shipping
                timelines, or variants before checking out.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isBuyer = msg.senderRole === 'buyer';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${isBuyer ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <span
                    className="w-8 h-8 rounded-md bg-[#F2F0EC] flex items-center justify-center text-base shrink-0"
                    aria-hidden="true"
                  >
                    {msg.senderEmoji}
                  </span>
                  <div
                    className={`max-w-[78%] rounded-lg px-3.5 py-2.5 text-sm ${
                      isBuyer
                        ? 'bg-[#171715] text-[#F9F8F6]'
                        : 'bg-[#F2F0EC] text-[#171715]'
                    }`}
                  >
                    <div
                      className={`text-[11px] mb-1 flex items-center gap-1.5 ${
                        isBuyer ? 'text-[#C9C5BC]' : 'text-[#73716A]'
                      }`}
                    >
                      <span>{msg.senderName}</span>
                      {msg.productTitle && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{msg.productTitle}</span>
                        </>
                      )}
                    </div>
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Composer */}
        <div className="p-4 border-t border-[#E4E1DA] bg-white space-y-3">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <label htmlFor="chat-message-input" className="sr-only">
              Message the store
            </label>
            <input
              id="chat-message-input"
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                user
                  ? `Message as ${user.name}...`
                  : 'Ask a question about your purchase...'
              }
              className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-[#D4D0C7] rounded-md text-[#171715] placeholder:text-[#96938A] focus:outline-none focus:border-[#171715]"
            />
            <button
              type="submit"
              disabled={!draft.trim() || sending}
              aria-label="Send message"
              className="px-4 py-2.5 rounded-md bg-[#171715] text-[#F9F8F6] text-sm font-medium hover:bg-[#2E2E2A] transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Send</span>
            </button>
          </form>

          <button
            type="button"
            onClick={onProceedToCheckout}
            className="w-full px-4 py-2.5 rounded-md border border-[#D4D0C7] bg-[#F9F8F6] text-[#171715] text-xs font-medium hover:bg-[#F2F0EC] transition-colors cursor-pointer"
          >
            Continue to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
