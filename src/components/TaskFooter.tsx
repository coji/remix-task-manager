import { type Handle, on } from 'remix/ui'
import { Button } from 'remix/ui/button'
import { Glyph } from 'remix/ui/glyph'
import { animations, runTween } from '../lib/animations'

interface Props {
  activeCount: number
  hasCompleted: boolean
  onClearCompleted: () => void
}

export default function TaskFooter(handle: Handle<Props>) {
  let displayCount = 0
  let prevCount = 0

  return ({ activeCount, hasCompleted, onClearCompleted }: Props) => {
    if (activeCount !== prevCount) {
      runTween(
        handle,
        { from: prevCount, to: activeCount, duration: 200 },
        (value) => {
          displayCount = Math.round(value)
          handle.update()
        },
      )
      prevCount = activeCount
    }

    return (
      <div class="text-muted mt-4 flex items-center justify-between pt-4 text-sm">
        <span>
          {displayCount} item{displayCount !== 1 ? 's' : ''} left
        </span>
        {hasCompleted && (
          <Button
            key="clear-btn"
            tone="ghost"
            startIcon={<Glyph name="trash" />}
            mix={[on('click', onClearCompleted), animations.fadeInOut()]}
          >
            Clear completed
          </Button>
        )}
      </div>
    )
  }
}
