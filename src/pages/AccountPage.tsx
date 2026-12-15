import { LogOut } from 'lucide-react';
import { EMOJI_AVATARS, type Order, type User } from '../types';
import { formatCurrency } from '../utils/storeLogic';

interface AccountPageProps {
  user: User;
  orders: Order[];
  onChangeEmoji: (emoji: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onNavigate: (path: string) => void;
}

export function AccountPage({
  user,
  orders,
  onChangeEmoji,
  onSignOut,
  onNavigate,
}: AccountPageProps) {
  const providerLabel =
    user.provider === 'google'
      ? 'Google'
      : user.provider === 'meta'
        ? 'Meta'
        : 'Email & Password';

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="border-b border-[#E4E1DA] pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span
            className="w-16 h-16 rounded-lg bg-[#F2F0EC] border border-[#E4E1DA] flex items-center justify-center text-3xl shrink-0"
            aria-label="Profile emoji avatar"
          >
            {user.avatarEmoji}
          </span>
          <div>
            <p className="text-xs text-[#73716A]">
              Customer Account · Signed in via {providerLabel}
            </p>
            <h1 className="mt-0.5 font-display text-3xl font-medium text-[#171715]">
              {user.name}
            </h1>
            <p className="text-sm text-[#575651]">{user.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#D4D0C7] bg-white text-sm font-medium text-[#171715] hover:bg-[#F9F8F6] cursor-pointer self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Emoji Avatar Picker */}
        <section className="lg:col-span-4 bg-white border border-[#E4E1DA] rounded-lg p-6 space-y-4">
          <h2 className="font-display text-xl font-medium text-[#171715]">
            Emoji Avatar
          </h2>
          <p className="text-xs text-[#575651]">
            Select the emoji shown next to your name in the header and store
            chat.
          </p>
          <div className="grid grid-cols-6 gap-2">
            {EMOJI_AVATARS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => onChangeEmoji(emoji)}
                aria-label={`Use ${emoji} as avatar`}
                aria-pressed={user.avatarEmoji === emoji}
                className={`h-11 rounded-md text-xl flex items-center justify-center border transition-colors cursor-pointer ${
                  user.avatarEmoji === emoji
                    ? 'border-[#171715] bg-[#F2F0EC]'
                    : 'border-[#E4E1DA] bg-white hover:bg-[#F9F8F6]'
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </section>

        {/* Order History */}
        <section className="lg:col-span-8 bg-white border border-[#E4E1DA] rounded-lg p-6 space-y-4">
          <h2 className="font-display text-xl font-medium text-[#171715]">
            Order History ({orders.length})
          </h2>

          {orders.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <span className="text-3xl block" aria-hidden="true">
                🧾
              </span>
              <p className="text-sm font-medium text-[#171715]">
                No orders placed yet
              </p>
              <p className="text-xs text-[#73716A]">
                Orders you complete at checkout will appear here.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/shop')}
                className="mt-2 px-4 py-2 rounded-md bg-[#171715] text-[#F9F8F6] text-xs font-medium cursor-pointer"
              >
                Browse Shop
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="border border-[#E4E1DA] rounded-md p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#73716A]">
                    <span className="font-mono font-medium text-[#171715]">
                      {order.id}
                    </span>
                    <span>
                      {order.status} ·{' '}
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="space-y-1.5 text-sm">
                    {order.items.map((item) => (
                      <div
                        key={`${order.id}-${item.productId}-${item.variant}`}
                        className="flex justify-between gap-4"
                      >
                        <span className="text-[#575651]">
                          {item.emoji} {item.title} ({item.variant}) ×{' '}
                          {item.quantity}
                        </span>
                        <span className="font-mono tabular-nums">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-[#F2F0EC] flex justify-between text-sm font-semibold">
                    <span>Total</span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
