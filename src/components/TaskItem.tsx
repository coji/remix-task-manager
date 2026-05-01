import { type Handle, on, ref } from 'remix/ui'
import { spring } from 'remix/ui/animation'
import { Button } from 'remix/ui/button'
import { Glyph } from 'remix/ui/glyph'
import { Menu, MenuItem, onMenuSelect } from 'remix/ui/menu'
import * as popover from 'remix/ui/popover'
import { animations, runDeleteAnimation } from '../lib/animations'
import { validateTaskTitle } from '../lib/schemas'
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
  let pendingDelete = false

  const runDelete = (id: number, onDelete: Props['onDelete']) => {
    if (isDeleting) return
    if (!rowEl) {
      onDelete(id)
      return
    }
    isDeleting = true
    pendingDelete = false
    handle.update()
    runDeleteAnimation(handle, rowEl, () => onDelete(id))
  }

  const requestDelete = () => {
    pendingDelete = true
    handle.update()
  }

  const cancelDelete = () => {
    if (!pendingDelete) return
    pendingDelete = false
    handle.update()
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
    const result = validateTaskTitle(editValue)
    if (result.ok) {
      onEdit(id, result.value)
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
          mix={on('dblclick', () => startEdit(task.title))}
          title="Double-click to edit, or use the menu"
        >
          {task.title}
        </span>
      )}
      <popover.Context>
        <Menu
          label={<Glyph name="menu" />}
          menuLabel={`Actions for "${task.title}"`}
          aria-label="Task actions"
          mix={[
            popover.anchor({ placement: 'bottom-end' }),
            onMenuSelect((event) => {
              switch (event.item.name) {
                case 'edit':
                  startEdit(task.title)
                  break
                case 'delete':
                  requestDelete()
                  break
              }
            }),
          ]}
        >
          <MenuItem name="edit">Edit</MenuItem>
          <MenuItem name="delete">Delete</MenuItem>
        </Menu>

        <div
          mix={[
            popover.surfaceStyle,
            popover.surface({
              open: pendingDelete,
              onHide: cancelDelete,
            }),
          ]}
        >
          <div mix={popover.contentStyle}>
            <p class="mb-3 text-sm">「{task.title}」を削除しますか？</p>
            <div class="flex justify-end gap-2">
              <Button tone="ghost" mix={on('click', cancelDelete)}>
                Cancel
              </Button>
              <Button
                tone="danger"
                startIcon={<Glyph name="trash" />}
                mix={on('click', () => runDelete(task.id, onDelete))}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      </popover.Context>
    </li>
  )
}
