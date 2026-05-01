import { type Handle, on, ref } from 'remix/ui'
import { spring } from 'remix/ui/animation'
import { Button } from 'remix/ui/button'
import { Glyph } from 'remix/ui/glyph'
import { animations } from '../lib/animations'
import { validateTaskTitle } from '../lib/schemas'

interface Props {
  onAdd: (title: string) => void
}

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
    <div class="mb-5 flex flex-col gap-2">
      <div class="flex gap-2">
        <input
          type="text"
          placeholder="Add a new task..."
          aria-invalid={errorMessage ? true : undefined}
          class="border-border bg-surface-strong text-text placeholder:text-placeholder focus:border-ring focus:shadow-ring flex-1 rounded-xl border px-3 py-2.25 text-[14px] focus:outline-none aria-invalid:border-red-500"
          style={{
            transition: spring.transition(
              ['transform', 'box-shadow', 'border-color'],
              'snappy',
            ),
            transform: isFocused ? 'scale(1.02)' : 'scale(1)',
            boxShadow: isFocused ? 'var(--shadow-ring)' : '0 0 0 transparent',
          }}
          mix={[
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
          class="text-sm text-red-500"
          mix={animations.fadeInOut()}
        >
          {errorMessage}
        </p>
      )}
    </div>
  )
}
