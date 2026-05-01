import { type Handle, on, ref } from 'remix/ui'
import { spring } from 'remix/ui/animation'

interface Props {
  onAdd: (title: string) => void
}

export default function TaskInput(handle: Handle<Props>) {
  let inputEl: HTMLInputElement | null = null
  let isFocused = false

  const handleSubmit = () => {
    if (inputEl?.value.trim()) {
      handle.props.onAdd(inputEl.value.trim())
      inputEl.value = ''
      inputEl?.focus()
    }
  }

  return () => (
    <div class="mb-5 flex gap-2">
      <input
        type="text"
        placeholder="Add a new task..."
        class="border-border bg-surface-strong text-text placeholder:text-placeholder focus:border-ring focus:shadow-ring flex-1 rounded-xl border px-3 py-2.25 text-[14px] focus:outline-none"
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
          on('keydown', (e) => {
            if (e.key === 'Enter' && !e.isComposing) {
              handleSubmit()
            }
          }),
        ]}
      />
      <button
        type="button"
        class="bg-accent shadow-accent hover:bg-accent-strong cursor-pointer rounded-[9px] px-5 py-1.75 text-[13px] font-semibold text-white transition active:translate-y-px"
        mix={on('click', handleSubmit)}
      >
        Add
      </button>
    </div>
  )
}
