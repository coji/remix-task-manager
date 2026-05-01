import { css, type Handle, on, ref } from 'remix/ui'
import { spring } from 'remix/ui/animation'
import { Button } from 'remix/ui/button'
import { Glyph } from 'remix/ui/glyph'
import { theme } from 'remix/ui/theme'
import { animations } from '../lib/animations'
import { validateTaskTitle } from '../lib/schemas'

interface Props {
  onAdd: (title: string) => void
}

const wrapperCss = css({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space.sm,
  marginBottom: theme.space.xl,
})

const rowCss = css({
  display: 'flex',
  gap: theme.space.sm,
})

const inputCss = css({
  flex: '1 1 0',
  padding: `${theme.space.sm} ${theme.space.md}`,
  border: `1px solid ${theme.colors.border.default}`,
  borderRadius: theme.radius.lg,
  backgroundColor: theme.surface.lvl1,
  color: theme.colors.text.primary,
  fontSize: theme.fontSize.md,
  outline: 'none',
  '&::placeholder': {
    color: theme.colors.text.muted,
    opacity: '0.7',
  },
  '&:focus': {
    borderColor: theme.colors.focus.ring,
  },
  '&[aria-invalid="true"]': {
    borderColor: theme.colors.action.danger.background,
  },
})

const errorCss = css({
  margin: '0',
  fontSize: theme.fontSize.sm,
  color: theme.colors.action.danger.background,
})

export default function TaskInput(handle: Handle<Props>) {
  let inputEl: HTMLInputElement | null = null
  let isFocused = false
  let errorMessage: string | null = null

  const handleSubmit = () => {
    if (!inputEl) return
    const result = validateTaskTitle(inputEl.value)
    if (!result.ok) {
      errorMessage = result.message
      handle.update()
      inputEl.focus()
      return
    }
    handle.props.onAdd(result.value)
    inputEl.value = ''
    errorMessage = null
    handle.update()
    inputEl.focus()
  }

  const clearError = () => {
    if (errorMessage) {
      errorMessage = null
      handle.update()
    }
  }

  return () => (
    <div mix={wrapperCss}>
      <div mix={rowCss}>
        <input
          type="text"
          placeholder="Add a new task..."
          aria-invalid={errorMessage ? true : undefined}
          style={{
            transition: spring.transition(
              ['transform', 'box-shadow', 'border-color'],
              'snappy',
            ),
            transform: isFocused ? 'scale(1.02)' : 'scale(1)',
            boxShadow: isFocused
              ? `0 0 0 3px ${theme.colors.focus.ring}33`
              : '0 0 0 transparent',
          }}
          mix={[
            inputCss,
            ref((el) => {
              inputEl = el as HTMLInputElement
            }),
            on('focus', () => {
              isFocused = true
              handle.update()
            }),
            on('blur', () => {
              isFocused = false
              handle.update()
            }),
            on('input', clearError),
            on('keydown', (e) => {
              if (e.key === 'Enter' && !e.isComposing) {
                handleSubmit()
              }
            }),
          ]}
        />
        <Button
          tone="primary"
          startIcon={<Glyph name="add" />}
          mix={on('click', handleSubmit)}
        >
          Add
        </Button>
      </div>
      {errorMessage && (
        <p
          key="task-input-error"
          mix={[errorCss, animations.fadeInOut()]}
        >
          {errorMessage}
        </p>
      )}
    </div>
  )
}
