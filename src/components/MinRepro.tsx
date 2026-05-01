import { type Handle, addEventListeners, css, on, ref } from 'remix/ui'
import { iconStyle as buttonIconStyle } from 'remix/ui/button'
import { Glyph } from 'remix/ui/glyph'
import { Menu, MenuItem, onMenuSelect } from 'remix/ui/menu'
import * as popover from 'remix/ui/popover'
import { animations } from '../lib/animations'
import { longPress } from '../lib/long-press'

class Store extends EventTarget {
  value = 'hello'
  set(v: string) {
    this.value = v
    this.dispatchEvent(new Event('change'))
  }
}

const wrapCss = css({ padding: 20, border: '1px solid red' })
const slotCss = css({
  flex: '1 1 0',
  display: 'flex',
  alignItems: 'center',
  minWidth: 0,
})
const titleCss = css({
  flex: '1 1 0',
  cursor: 'pointer',
  textDecoration: 'underline',
})
const inputCss = css({ flex: '1 1 0' })
const anchorWrapCss = css({ display: 'inline-flex' })

interface SlotProps {
  isEditing: boolean
  value: string
  onCommit: (v: string) => void
  onStartEdit: () => void
  onCancel: () => void
}

// TaskItem と同じ: TitleSlot が input/span を直接返し、isEditing は親 prop
function TitleSlot(handle: Handle<SlotProps>) {
  let inputEl: HTMLInputElement | null = null
  let currentValue = ''

  return () => {
    const { isEditing, value, onCommit, onStartEdit, onCancel } = handle.props

    if (isEditing) {
      return (
        <input
          type="text"
          mix={[
            inputCss,
            ref((el) => {
              inputEl = el as HTMLInputElement
              currentValue = value
              inputEl.value = currentValue
              inputEl.focus()
              inputEl.select()
            }),
            on('input', (e) => {
              currentValue = (e.target as HTMLInputElement).value
            }),
            on('keydown', (e) => {
              if (e.key === 'Enter' && !e.isComposing) onCommit(currentValue)
              else if (e.key === 'Escape') onCancel()
            }),
            on('blur', () => onCancel()),
          ]}
        />
      )
    }

    return (
      <span
        mix={[
          titleCss,
          on('dblclick', onStartEdit),
          longPress((e) => {
            e.preventDefault()
            onStartEdit()
          }),
        ]}
      >
        {value}
      </span>
    )
  }
}

// 親 App ↔ TaskList の関係を模倣: 外側 store を持つ親 + child component
interface FakeTask {
  id: number
  title: string
}

class TasksStore extends EventTarget {
  tasks: FakeTask[] = [
    { id: 1, title: 'hello' },
    { id: 2, title: 'world' },
  ]
  setTitle(id: number, title: string) {
    const t = this.tasks.find((t) => t.id === id)
    if (t) t.title = title
    this.dispatchEvent(new Event('change'))
  }
}

const rowCss = css({
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  paddingBlock: 8,
})
const ulCss = css({
  margin: 0,
  padding: 0,
  listStyle: 'none',
})

interface TaskRowProps {
  task: FakeTask
  onEdit: (id: number, title: string) => void
}

// TaskItem 相当: <li>, animations.slideIn(), checkbox, etc.
function TaskRow(handle: Handle<TaskRowProps>) {
  let isEditing = false

  const startEdit = () => {
    isEditing = true
    handle.update()
  }
  const cancelEdit = () => {
    if (!isEditing) return
    isEditing = false
    handle.update()
  }
  const commit = (v: string) => {
    handle.props.onEdit(handle.props.task.id, v)
    isEditing = false
    handle.update()
  }

  return () => {
    const task = handle.props.task
    return (
      <li tabindex={0} mix={[rowCss, animations.slideIn()]}>
        <input type="checkbox" />
        <div mix={slotCss}>
          <TitleSlot
            isEditing={isEditing}
            value={task.title}
            onCommit={commit}
            onStartEdit={startEdit}
            onCancel={cancelEdit}
          />
        </div>
        <popover.Context>
          <span
            mix={[anchorWrapCss, popover.anchor({ placement: 'bottom-end' })]}
          >
            <popover.Context>
              <Menu
                label={<Glyph mix={buttonIconStyle} name="menu" />}
                mix={onMenuSelect(() => {})}
              >
                <MenuItem name="edit">Edit</MenuItem>
                <MenuItem name="delete">Delete</MenuItem>
              </Menu>
            </popover.Context>
          </span>
          <div
            mix={[
              popover.surfaceStyle,
              popover.surface({ open: false, onHide: () => {} }),
            ]}
          >
            confirm
          </div>
        </popover.Context>
      </li>
    )
  }
}

// 親 = App 相当
export default function MinRepro(handle: Handle) {
  const store = new TasksStore()
  addEventListeners(store, handle.signal, { change: () => handle.update() })

  return () => (
    <div mix={wrapCss}>
      <p>parent</p>
      <ul mix={ulCss}>
        {store.tasks.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            onEdit={(id, title) => store.setTitle(id, title)}
          />
        ))}
      </ul>
    </div>
  )
}
