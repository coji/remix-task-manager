import { type Handle, on, ref } from 'remix/ui'
import { spring } from 'remix/ui/animation'
import { animations, runDeleteAnimation } from '../lib/animations'
import { longPress } from '../lib/long-press'
import type { Task } from '../types'

interface Props {
  task: Task
  onToggle: (id: number) => void
  onDelete: (id: number) => void
  onEdit: (id: number, title: string) => void
}

export default function TaskItem(handle: Handle<Props>) {
  let isEditing = false
  let editValue = ''
  let inputEl: HTMLInputElement | null = null
  let rowEl: HTMLLIElement | null = null
  let isDeleting = false

  const handleDelete = (id: number, onDelete: Props['onDelete']) => {
    if (isDeleting) return
    if (!rowEl) {
      onDelete(id)
      return
    }
    isDeleting = true
    runDeleteAnimation(handle, rowEl, () => onDelete(id))
  }

  const startEdit = (title: string) => {
    isEditing = true
    editValue = title
    handle.update()
    handle.queueTask(() => {
      inputEl?.focus()
      inputEl?.select()
    })
  }

  const cancelEdit = () => {
    isEditing = false
    handle.update()
  }

  const confirmEdit = (id: number, onEdit: Props['onEdit']) => {
    if (editValue.trim()) {
      onEdit(id, editValue.trim())
    }
    isEditing = false
    handle.update()
  }

  return ({ task, onToggle, onDelete, onEdit }: Props) => (
    <li
      tabindex={0}
      class="border-border-soft hover:bg-surface-weak focus:bg-surface-stronger flex items-center gap-3 border-b py-2.5 transition outline-none"
      mix={[
        ref((el) => {
          rowEl = el as HTMLLIElement
        }),
        animations.slideIn(),
      ]}
    >
      <input
        type="checkbox"
        checked={task.completed}
        class="accent-accent h-5 w-5 cursor-pointer"
        style={{
          transition: spring.transition('transform', 'bouncy'),
          transform: task.completed ? 'scale(1.2)' : 'scale(1)',
        }}
        mix={on('change', () => onToggle(task.id))}
      />
      {isEditing ? (
        <input
          type="text"
          value={editValue}
          class="border-border bg-surface-strong text-text focus:border-ring focus:shadow-ring flex-1 rounded-xl border px-3 py-1.75 text-[14px] focus:outline-none"
          mix={[
            ref((el) => {
              inputEl = el as HTMLInputElement
            }),
            on('input', (e) => {
              editValue = (e.target as HTMLInputElement).value
            }),
            on('keydown', (e) => {
              if (e.key === 'Enter' && !e.isComposing) {
                confirmEdit(task.id, onEdit)
              } else if (e.key === 'Escape') {
                cancelEdit()
              }
            }),
            on('blur', () => cancelEdit()),
          ]}
        />
      ) : (
        <span
          class={`flex-1 cursor-pointer text-base select-none ${
            task.completed ? 'text-muted line-through' : ''
          }`}
          mix={longPress((e) => {
            e.preventDefault()
            startEdit(task.title)
          })}
          title="Long press to edit"
        >
          {task.title}
        </span>
      )}
      <button
        type="button"
        class="text-muted hover:border-danger-border hover:bg-danger-soft hover:text-danger cursor-pointer rounded-[9px] border border-transparent px-2 py-1 text-[13px] font-semibold transition active:translate-y-px"
        mix={on('click', () => handleDelete(task.id, onDelete))}
      >
        Delete
      </button>
    </li>
  )
}
