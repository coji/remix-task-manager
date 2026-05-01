import { css, type Handle, on, ref } from 'remix/ui'
import { spring } from 'remix/ui/animation'
import { Button, iconStyle as buttonIconStyle } from 'remix/ui/button'
import { Glyph } from 'remix/ui/glyph'
import { Menu, MenuItem, onMenuSelect } from 'remix/ui/menu'
import * as popover from 'remix/ui/popover'
import { theme } from 'remix/ui/theme'
import { animations, runDeleteAnimation } from '../lib/animations'
import { longPress } from '../lib/long-press'
import { validateTaskTitle } from '../lib/schemas'
import type { Task } from '../types'

interface Props {
  task: Task
  onToggle: (id: number) => void
  onDelete: (id: number) => void
  onEdit: (id: number, title: string) => void
}

const rowCss = css({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space.md,
  paddingBlock: theme.space.sm,
  borderBottom: `1px solid ${theme.colors.border.subtle}`,
  outline: 'none',
  transition: 'background-color 150ms ease',
  '&:hover': {
    backgroundColor: theme.surface.lvl1,
  },
  '&:focus': {
    backgroundColor: theme.surface.lvl2,
  },
})

const checkboxCss = css({
  width: '20px',
  height: '20px',
  cursor: 'pointer',
  accentColor: theme.colors.action.primary.background,
})

const editInputCss = css({
  flex: '1 1 0',
  padding: `${theme.space.xs} ${theme.space.md}`,
  border: `1px solid ${theme.colors.border.default}`,
  borderRadius: theme.radius.lg,
  backgroundColor: theme.surface.lvl1,
  color: theme.colors.text.primary,
  fontSize: theme.fontSize.md,
  outline: 'none',
  '&:focus': {
    borderColor: theme.colors.focus.ring,
    boxShadow: `0 0 0 3px ${theme.colors.focus.ring}33`,
  },
})

const titleCss = css({
  flex: '1 1 0',
  cursor: 'pointer',
  fontSize: theme.fontSize.lg,
  userSelect: 'none',
})

const titleCompletedCss = css({
  color: theme.colors.text.muted,
  textDecoration: 'line-through',
})

const anchorWrapCss = css({
  display: 'inline-flex',
})

const confirmTextCss = css({
  margin: `0 0 ${theme.space.md}`,
  fontSize: theme.fontSize.sm,
})

const confirmActionsCss = css({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: theme.space.sm,
})

export default function TaskItem(handle: Handle<Props>) {
  let isEditing = false
  let editValue = ''
  let inputEl: HTMLInputElement | null = null
  let rowEl: HTMLLIElement | null = null
  let isDeleting = false
  let pendingDelete = false
  // Menu から Edit を選択した直後、Menu.closeAll() が trigger に focus を戻して
  // 入力 input が blur されてしまう。短時間の "ガード期間" 中は blur を無視して再フォーカス。
  let editFocusGuardUntil = 0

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

  const startEdit = (title: string, fromMenu = false) => {
    isEditing = true
    editValue = title
    if (fromMenu) {
      editFocusGuardUntil = performance.now() + 300
    }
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
      mix={[
        rowCss,
        ref((el) => {
          rowEl = el as HTMLLIElement
        }),
        animations.slideIn(),
      ]}
    >
      <input
        type="checkbox"
        checked={task.completed}
        style={{
          transition: spring.transition('transform', 'bouncy'),
          transform: task.completed ? 'scale(1.2)' : 'scale(1)',
        }}
        mix={[checkboxCss, on('change', () => onToggle(task.id))]}
      />
      {isEditing ? (
        <input
          type="text"
          value={editValue}
          mix={[
            editInputCss,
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
            on('blur', () => {
              if (performance.now() < editFocusGuardUntil) {
                requestAnimationFrame(() => {
                  if (isEditing) inputEl?.focus()
                })
                return
              }
              cancelEdit()
            }),
          ]}
        />
      ) : (
        <span
          mix={[
            titleCss,
            task.completed && titleCompletedCss,
            on('dblclick', () => startEdit(task.title)),
            longPress((e) => {
              e.preventDefault()
              startEdit(task.title)
            }),
          ]}
          title="Double-click or long-press to edit, or use the menu"
        >
          {task.title}
        </span>
      )}
      {/* 外側 popover context: 削除確認用 */}
      <popover.Context>
        {/* anchor 要素 (kebab ボタン全体を包む) */}
        <span
          mix={[anchorWrapCss, popover.anchor({ placement: 'bottom-end' })]}
        >
          {/* 内側 popover context: Menu 自身のドロップダウン用 */}
          <popover.Context>
            <Menu
              label={<Glyph mix={buttonIconStyle} name="menu" />}
              menuLabel={`Actions for "${task.title}"`}
              aria-label="Task actions"
              mix={onMenuSelect((event) => {
                switch (event.item.name) {
                  case 'edit':
                    startEdit(task.title, true)
                    break
                  case 'delete':
                    requestDelete()
                    break
                }
              })}
            >
              <MenuItem name="edit">Edit</MenuItem>
              <MenuItem name="delete">Delete</MenuItem>
            </Menu>
          </popover.Context>
        </span>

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
            <p mix={confirmTextCss}>「{task.title}」を削除しますか？</p>
            <div mix={confirmActionsCss}>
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
