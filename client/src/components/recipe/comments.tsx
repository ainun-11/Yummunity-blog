'use client';

import { CornerDownRight, MessageCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, useSyncExternalStore } from 'react';
import { toast } from 'sonner';
import { clientApi } from '@/lib/api';
import { cn } from '@/lib/cn';
import { initials, timeAgo } from '@/lib/format';
import type { Comment } from '@/lib/types';

const TINTS = ['bg-tomato-soft text-tomato-deep', 'bg-herb-soft text-herb', 'bg-paper-3 text-ink-2', 'bg-[#f5e6c4] text-[#7a5a12]'];
const tintFor = (name: string) => TINTS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % TINTS.length];

const IDENTITY_KEY = 'yummunity.commenter';
const subscribeNoop = () => () => undefined;

function useStoredIdentity() {
  const raw = useSyncExternalStore(
    subscribeNoop,
    () => window.localStorage.getItem(IDENTITY_KEY) ?? '',
    () => '',
  );
  try {
    return raw ? (JSON.parse(raw) as { name: string; email: string }) : { name: '', email: '' };
  } catch {
    return { name: '', email: '' };
  }
}

interface CommentsProps {
  recipeId: number;
  authorName: string;
  initialComments: Comment[];
}

export function Comments({ recipeId, authorName, initialComments }: CommentsProps) {
  const [comments, setComments] = useState(initialComments);
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [fresh, setFresh] = useState<number | null>(null);
  const total = comments.reduce((sum, c) => sum + 1 + c.replies.length, 0);

  const onPosted = (comment: Comment) => {
    setFresh(comment.id);
    if (comment.parentId) {
      setComments((prev) => prev.map((c) => (c.id === comment.parentId ? { ...c, replies: [...c.replies, comment] } : c)));
      setReplyTo(null);
    } else {
      setComments((prev) => [comment, ...prev]);
    }
  };

  return (
    <section id="comments" aria-labelledby="comments-heading" className="no-print">
      <div className="flex items-baseline gap-4">
        <h2 id="comments-heading" className="font-display text-[2.6rem] leading-none">
          Notes from the kitchen
        </h2>
        <span className="font-mono text-sm text-ink-3">{total}</span>
      </div>
      <p className="mt-3 text-ink-2">Made it? Changed something? Tell the next cook how it went.</p>

      <CommentForm recipeId={recipeId} onPosted={onPosted} className="mt-8" />

      {comments.length === 0 ? (
        <div className="mt-10 flex items-center gap-3 rounded-2xl bg-paper-2 px-5 py-6 text-ink-2">
          <MessageCircle className="size-5 text-ink-3" strokeWidth={1.75} />
          No notes yet. Be the first to share how it turned out.
        </div>
      ) : (
        <ul className="mt-10 space-y-2">
          <AnimatePresence initial={false}>
            {comments.map((comment) => (
              <motion.li
                key={comment.id}
                layout="position"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
                className="border-b border-line pb-6 last:border-b-0"
              >
                <CommentItem
                  comment={comment}
                  isCook={comment.name === authorName}
                  highlight={fresh === comment.id}
                  onReply={() => setReplyTo(replyTo === comment.id ? null : comment.id)}
                  replying={replyTo === comment.id}
                />
                {(comment.replies.length > 0 || replyTo === comment.id) && (
                  <div className="mt-2 ml-5 space-y-4 border-l border-line pl-5 sm:ml-14">
                    {comment.replies.map((reply) => (
                      <motion.div
                        key={reply.id}
                        initial={fresh === reply.id ? { opacity: 0, y: -6 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <CommentItem comment={reply} isCook={reply.name === authorName} highlight={fresh === reply.id} compact />
                      </motion.div>
                    ))}
                    <AnimatePresence>
                      {replyTo === comment.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
                          className="overflow-hidden"
                        >
                          <CommentForm
                            recipeId={recipeId}
                            parentId={comment.id}
                            replyingTo={comment.name}
                            onPosted={onPosted}
                            onCancel={() => setReplyTo(null)}
                            className="pt-2 pb-1"
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}

function CommentItem({
  comment,
  isCook,
  highlight,
  onReply,
  replying,
  compact,
}: {
  comment: Comment;
  isCook: boolean;
  highlight: boolean;
  onReply?: () => void;
  replying?: boolean;
  compact?: boolean;
}) {
  return (
    <article className={cn('flex gap-4 rounded-2xl pt-4 transition-colors duration-1000', highlight && 'bg-butter/10')}>
      <span
        aria-hidden
        className={cn(
          'grid shrink-0 place-items-center rounded-full font-mono font-medium',
          compact ? 'size-8 text-[0.65rem]' : 'size-10 text-xs',
          isCook ? 'bg-ink text-paper' : tintFor(comment.name),
        )}
      >
        {initials(comment.name)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="font-medium">{comment.name}</span>
          {isCook && <span className="eyebrow rounded-full bg-tomato px-2 py-1 text-[0.6rem] text-paper">Recipe author</span>}
          <time dateTime={comment.createdAt} className="text-sm text-ink-3" suppressHydrationWarning>
            {timeAgo(comment.createdAt)}
          </time>
        </p>
        <p className="mt-1.5 leading-relaxed text-ink-2">{comment.content}</p>
        {onReply && (
          <button
            type="button"
            onClick={onReply}
            aria-expanded={replying}
            className="mt-2 inline-flex items-center gap-1.5 text-sm text-ink-3 transition-colors hover:text-tomato"
          >
            <CornerDownRight className="size-3.5" /> {replying ? 'Cancel reply' : 'Reply'}
          </button>
        )}
      </div>
    </article>
  );
}

function CommentForm({
  recipeId,
  parentId,
  replyingTo,
  onPosted,
  onCancel,
  className,
}: {
  recipeId: number;
  parentId?: number;
  replyingTo?: string;
  onPosted: (comment: Comment) => void;
  onCancel?: () => void;
  className?: string;
}) {
  const stored = useStoredIdentity();
  const [name, setName] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const nameValue = name ?? stored.name;
  const emailValue = email ?? stored.email;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSending(true);
    try {
      const comment = await clientApi.postComment({ recipeId, parentId, name: nameValue, email: emailValue, content });
      window.localStorage.setItem(IDENTITY_KEY, JSON.stringify({ name: nameValue.trim(), email: emailValue.trim() }));
      setContent('');
      onPosted(comment);
      toast(parentId ? 'Reply posted' : 'Thanks for the note', { description: 'It is live on the recipe now.' });
    } catch (err) {
      const message = (err as Error).message;
      setError(message.charAt(0).toUpperCase() + message.slice(1));
    } finally {
      setSending(false);
    }
  };

  const field =
    'h-12 w-full rounded-2xl border border-line bg-card px-4 outline-none transition-colors placeholder:text-ink-3 focus:border-ink/40';

  return (
    <form onSubmit={submit} className={cn('space-y-3', className)} noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          <span className="sr-only">Your name</span>
          <input
            required
            minLength={2}
            maxLength={60}
            value={nameValue}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            autoComplete="name"
            className={field}
          />
        </label>
        <label>
          <span className="sr-only">Email, never shown publicly</span>
          <input
            required
            type="email"
            value={emailValue}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email (never shown)"
            autoComplete="email"
            className={field}
          />
        </label>
      </div>
      <label className="block">
        <span className="sr-only">{replyingTo ? `Reply to ${replyingTo}` : 'Your note'}</span>
        <textarea
          required
          minLength={3}
          maxLength={1000}
          rows={parentId ? 3 : 4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={replyingTo ? `Reply to ${replyingTo}…` : 'How did it turn out?'}
          className="w-full resize-y rounded-2xl border border-line bg-card px-4 py-3 leading-relaxed outline-none transition-colors placeholder:text-ink-3 focus:border-ink/40"
        />
      </label>
      <AnimatePresence>
        {error && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-sm text-tomato"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={sending}
          className="press inline-flex h-11 items-center rounded-full bg-ink px-6 text-sm font-medium text-paper transition-colors hover:bg-ink-2 disabled:opacity-60"
        >
          {sending ? 'Posting…' : parentId ? 'Post reply' : 'Post note'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-sm text-ink-3 hover:text-ink">
            Cancel
          </button>
        )}
        <span className="ml-auto font-mono text-xs text-ink-3 tabular-nums">{content.length}/1000</span>
      </div>
    </form>
  );
}
