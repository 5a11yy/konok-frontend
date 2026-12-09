// Небольшой набор UI-примитивов в духе shadcn/ui (без лишних зависимостей).
import {
  forwardRef,
  useEffect,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react'
import { Loader2, X } from 'lucide-react'
import { cn } from '../lib/utils'
import { t } from '../lib/i18n'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline' | 'success'
type Size = 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary: 'bg-ink text-sand-50 hover:bg-ink/90 shadow-sm',
  secondary: 'bg-ochre-500 text-white hover:bg-ochre-600 shadow-sm',
  success: 'bg-steppe-500 text-white hover:bg-steppe-600 shadow-sm',
  danger: 'bg-white text-felt-600 ring-1 ring-felt-500/30 hover:bg-felt-500/5',
  outline: 'bg-white text-ink ring-1 ring-sand-300 hover:bg-sand-100',
  ghost: 'text-ink-soft hover:bg-sand-100 hover:text-ink',
}
const sizes: Record<Size, string> = {
  sm: 'h-9 px-3 text-sm rounded-lg',
  md: 'h-11 px-5 text-sm rounded-xl',
  lg: 'h-13 px-7 text-base rounded-2xl',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, disabled, children, ...rest }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre-500 focus-visible:ring-offset-2 active:scale-[.98] disabled:pointer-events-none disabled:opacity-55',
        variants[variant],
        sizes[size],
        className,
      )}
      {...rest}
    >
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  ),
)
Button.displayName = 'Button'

export const Card = ({ className, ...rest }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('rounded-3xl bg-white ring-1 ring-sand-200 shadow-[0_1px_0_#eee2cf,0_10px_30px_-18px_rgba(43,33,24,.25)]', className)} {...rest} />
)

export const Badge = ({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) => (
  <span
    className={cn('inline-flex items-center gap-1 rounded-full bg-sand-100 px-2.5 py-1 text-xs font-medium text-ink-soft ring-1 ring-sand-200', className)}
    {...rest}
  />
)

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, ...rest }, ref) => (
  <input
    ref={ref}
    className={cn(
      'h-11 w-full rounded-xl bg-white px-4 text-sm ring-1 ring-sand-300 transition placeholder:text-ink-soft/50 focus:outline-none focus:ring-2 focus:ring-ochre-500 disabled:opacity-60',
      className,
    )}
    {...rest}
  />
))
Input.displayName = 'Input'

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...rest }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'w-full resize-none rounded-xl bg-white px-4 py-3 text-sm ring-1 ring-sand-300 transition placeholder:text-ink-soft/50 focus:outline-none focus:ring-2 focus:ring-ochre-500',
        className,
      )}
      {...rest}
    />
  ),
)
Textarea.displayName = 'Textarea'

export const Label = ({ className, ...rest }: HTMLAttributes<HTMLLabelElement> & { htmlFor?: string }) => (
  <label className={cn('mb-1.5 block text-sm font-semibold text-ink', className)} {...rest} />
)

export const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn('animate-pulse rounded-xl bg-sand-200/70', className)} />
)

export function Dialog({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean
  onClose: () => void
  title?: ReactNode
  children: ReactNode
  className?: string
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-[1000] flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]" onClick={onClose} />
      <div
        className={cn(
          'animate-rise relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-sand-50 p-6 shadow-2xl sm:max-w-md sm:rounded-3xl',
          className,
        )}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 cursor-pointer rounded-full p-1.5 text-ink-soft hover:bg-sand-200"
          aria-label={t('common.close')}
        >
          <X className="size-5" />
        </button>
        {title && <h2 className="mb-4 pr-8 font-display text-xl font-bold">{title}</h2>}
        {children}
      </div>
    </div>
  )
}

export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: ReactNode; action?: ReactNode }) {
  return (
    <Card className="flex flex-col items-center px-6 py-12 text-center">
      {icon && <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-sand-100 text-ochre-600">{icon}</div>}
      <h3 className="font-display text-lg font-bold">{title}</h3>
      {text && <p className="mt-2 max-w-md text-sm text-ink-soft">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </Card>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Card className="flex flex-col items-center px-6 py-10 text-center ring-felt-500/30">
      <p className="font-semibold text-felt-600">{t('common.loadFailed')}</p>
      <p className="mt-1 max-w-md text-sm text-ink-soft">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          {t('common.retry')}
        </Button>
      )}
    </Card>
  )
}
