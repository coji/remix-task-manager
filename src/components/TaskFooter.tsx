import { css, type Handle, on } from 'remix/ui'
import { Button } from 'remix/ui/button'
import { Glyph } from 'remix/ui/glyph'
import { theme } from 'remix/ui/theme'
import { animations, runTween } from '../lib/animations'

interface Props {
  activeCount: number
  hasCompleted: boolean
  onClearCompleted: () => void
}

const rowCss = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginTop: theme.space.lg,
  paddingTop: theme.space.lg,
  fontSize: theme.fontSize.md,
  color: theme.colors.text.muted,
})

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
      <div mix={rowCss}>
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
