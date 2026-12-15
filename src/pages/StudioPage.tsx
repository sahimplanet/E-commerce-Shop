import { Send, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import { AuthPanel } from '../components/AuthPanel';
import {
  PRODUCT_EMOJIS,
  type ChatMessage,
  type Product,
  type User,
} from '../types';
import { formatCurrency, validateProductInput } from '../utils/storeLogic';

interface StudioPageProps {
  user: User | null;
  products: Product[];
  messages: ChatMessage[];
  onAuthSuccess: (user: User) => void;
  onCreateProduct: (input: {
    title: string;
    category: string;
    price: number;
    stock: number;
    description: string;
    variants: string[];
    emoji: string;
    imageUrl?: string;
  }) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onSendSellerReply: (text: string) => Promise<void>;
}

export function StudioPage({
  user,
  products,
  messages,
  onAuthSuccess,
  onCreateProduct,
  onDeleteProduct,
  onSendSellerReply,
}: StudioPageProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('10');
  const [variantsRaw, setVariantsRaw] = useState('Standard');
  const [description, setDescription] = useState('');
  const [emoji, setEmoji] = useState<string>(PRODUCT_EMOJIS[0]);
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [sellerReply, setSellerReply] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 750_000) {
      setError('Image must be under 750KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const parsedPrice = Number(price);
    const parsedStock = Math.floor(Number(stock));

    const validationError = validateProductInput({
      title,
      category,
      price: parsedPrice,
      stock: parsedStock,
      description,
    });
    if (validationError) {
      setError(validationError);
      return;
    }

    const variants = variantsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);

    setSubmitting(true);
    try {
      await onCreateProduct({
        title: title.trim(),
        category: category.trim(),
        price: parsedPrice,
        stock: parsedStock,
        description: description.trim(),
        variants: variants.length > 0 ? variants : ['Standard'],
        emoji,
        imageUrl,
      });
      setTitle('');
      setCategory('');
      setPrice('');
      setStock('10');
      setVariantsRaw('Standard');
      setDescription('');
      setImageUrl(undefined);
      setSuccessMsg('Product published to the storefront.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to publish product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSellerReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = sellerReply.trim();
    if (!trimmed || sendingReply) return;
    setSendingReply(true);
    try {
      await onSendSellerReply(trimmed);
      setSellerReply('');
    } finally {
      setSendingReply(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        <div className="max-w-md mx-auto space-y-6">
          <div className="bg-white border border-[#E4E1DA] rounded-lg p-5">
            <p className="text-xs font-medium text-[#73716A]">
              Store Studio
            </p>
            <h1 className="mt-1 font-display text-2xl font-medium text-[#171715]">
              Sign in to manage catalog
            </h1>
            <p className="mt-1.5 text-sm text-[#575651] leading-relaxed">
              Sign in to publish products, upload visuals, and reply to buyer
              inquiries.
            </p>
          </div>
          <AuthPanel
            onSuccess={onAuthSuccess}
            heading="Store Owner Sign In"
            subheading="Authenticate to unlock Store Studio publishing."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="border-b border-[#E4E1DA] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#73716A]">
            Merchant Workspace
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-medium text-[#171715]">
            Store Studio
          </h1>
        </div>
        <div className="flex items-center gap-2 text-sm text-[#575651]">
          <span aria-hidden="true">{user.avatarEmoji}</span>
          <span>Signed in as {user.name}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Publish Product Form */}
        <section className="lg:col-span-6 bg-white border border-[#E4E1DA] rounded-lg p-6 sm:p-8">
          <h2 className="font-display text-2xl font-medium text-[#171715] mb-6">
            Publish Product
          </h2>

          <form onSubmit={handlePublish} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="prod-title"
                className="block text-xs font-medium text-[#171715] mb-1.5"
              >
                Product title
              </label>
              <input
                id="prod-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Stoneware Pour-Over Kettle"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D0C7] rounded-md focus:outline-none focus:border-[#171715]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="prod-category"
                  className="block text-xs font-medium text-[#171715] mb-1.5"
                >
                  Category
                </label>
                <input
                  id="prod-category"
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Kitchen"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D0C7] rounded-md focus:outline-none focus:border-[#171715]"
                />
              </div>
              <div>
                <label
                  htmlFor="prod-price"
                  className="block text-xs font-medium text-[#171715] mb-1.5"
                >
                  Price (USD)
                </label>
                <input
                  id="prod-price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="85.00"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-[#D4D0C7] rounded-md focus:outline-none focus:border-[#171715]"
                />
              </div>
              <div>
                <label
                  htmlFor="prod-stock"
                  className="block text-xs font-medium text-[#171715] mb-1.5"
                >
                  Stock
                </label>
                <input
                  id="prod-stock"
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-[#D4D0C7] rounded-md focus:outline-none focus:border-[#171715]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="prod-variants"
                className="block text-xs font-medium text-[#171715] mb-1.5"
              >
                Options / Variants (comma separated)
              </label>
              <input
                id="prod-variants"
                type="text"
                value={variantsRaw}
                onChange={(e) => setVariantsRaw(e.target.value)}
                placeholder="Matte Sand, Charcoal"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D0C7] rounded-md focus:outline-none focus:border-[#171715]"
              />
            </div>

            <div>
              <label
                htmlFor="prod-description"
                className="block text-xs font-medium text-[#171715] mb-1.5"
              >
                Description
              </label>
              <textarea
                id="prod-description"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe materials, dimensions, and care details..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D0C7] rounded-md focus:outline-none focus:border-[#171715]"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-[#171715] mb-1.5">
                Product emblem emoji
              </span>
              <div className="grid grid-cols-6 gap-1.5">
                {PRODUCT_EMOJIS.map((itemEmoji) => (
                  <button
                    key={itemEmoji}
                    type="button"
                    onClick={() => setEmoji(itemEmoji)}
                    aria-label={`Select product emoji ${itemEmoji}`}
                    aria-pressed={emoji === itemEmoji}
                    className={`h-10 rounded-md text-lg flex items-center justify-center border cursor-pointer ${
                      emoji === itemEmoji
                        ? 'border-[#171715] bg-[#F2F0EC]'
                        : 'border-[#E4E1DA] bg-white hover:bg-[#F9F8F6]'
                    }`}
                  >
                    {itemEmoji}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="prod-image"
                className="block text-xs font-medium text-[#171715] mb-1.5"
              >
                Optional product photo (max 750KB)
              </label>
              <label
                htmlFor="prod-image"
                className="flex items-center justify-center gap-2 px-4 py-3 border border-dashed border-[#D4D0C7] rounded-md text-xs font-medium text-[#575651] hover:bg-[#F9F8F6] cursor-pointer"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>{imageUrl ? 'Photo attached — click to replace' : 'Upload image file'}</span>
                <input
                  id="prod-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageFile}
                  className="sr-only"
                />
              </label>
            </div>

            {error && (
              <p
                role="alert"
                className="text-xs font-medium text-[#9E2A2B] bg-[#FDF4F4] border border-[#E8C5C5] rounded-md px-3 py-2"
              >
                {error}
              </p>
            )}
            {successMsg && (
              <p
                role="status"
                className="text-xs font-medium text-[#1F5E3B] bg-[#F3F8F5] border border-[#C3DEC9] rounded-md px-3 py-2"
              >
                {successMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full px-5 py-3 rounded-md bg-[#171715] text-[#F9F8F6] text-sm font-medium hover:bg-[#2E2E2A] transition-colors min-h-[44px] cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Publishing...' : 'Publish to Storefront'}
            </button>
          </form>
        </section>

        {/* Right Column: Live Inventory & Store Chat Inbox */}
        <div className="lg:col-span-6 space-y-8">
          <section className="bg-white border border-[#E4E1DA] rounded-lg p-6">
            <h2 className="font-display text-xl font-medium text-[#171715] mb-4">
              Published Catalog ({products.length})
            </h2>

            {products.length === 0 ? (
              <p className="text-sm text-[#73716A]">
                No items published yet. Use the form to add your first item.
              </p>
            ) : (
              <div className="divide-y divide-[#F2F0EC]">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-10 h-10 rounded bg-[#F2F0EC] flex items-center justify-center text-xl shrink-0"
                        aria-hidden="true"
                      >
                        {product.emoji}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#171715] truncate">
                          {product.title}
                        </p>
                        <p className="text-xs text-[#73716A] tabular-nums">
                          {product.category} · {formatCurrency(product.price)} · Stock:{' '}
                          {product.stock}
                        </p>
                      </div>
                    </div>

                    {product.ownerId === user.id && (
                      <button
                        type="button"
                        onClick={() => onDeleteProduct(product.id)}
                        aria-label={`Delete ${product.title}`}
                        className="p-2 text-[#73716A] hover:text-[#9E2A2B] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white border border-[#E4E1DA] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-xl font-medium text-[#171715]">
              Store Concierge Inbox ({messages.length})
            </h2>

            {messages.length === 0 ? (
              <p className="text-sm text-[#73716A]">
                No buyer chat messages yet. When shoppers ask questions before
                buying, messages appear here.
              </p>
            ) : (
              <div className="max-h-60 overflow-y-auto space-y-2.5 pr-1">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-3 rounded-md bg-[#F9F8F6] border border-[#E4E1DA] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-[#73716A]">
                      <span className="font-medium text-[#171715]">
                        {msg.senderEmoji} {msg.senderName}
                      </span>
                      {msg.productTitle && <span>{msg.productTitle}</span>}
                    </div>
                    <p className="text-sm text-[#171715]">{msg.text}</p>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleSellerReplySubmit} className="flex gap-2">
              <label htmlFor="seller-reply-input" className="sr-only">
                Reply as Store Concierge
              </label>
              <input
                id="seller-reply-input"
                type="text"
                value={sellerReply}
                onChange={(e) => setSellerReply(e.target.value)}
                placeholder="Reply as Store Concierge..."
                className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-[#D4D0C7] rounded-md focus:outline-none focus:border-[#171715]"
              />
              <button
                type="submit"
                disabled={!sellerReply.trim() || sendingReply}
                className="px-4 py-2.5 rounded-md bg-[#171715] text-[#F9F8F6] text-sm font-medium hover:bg-[#2E2E2A] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Reply</span>
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
