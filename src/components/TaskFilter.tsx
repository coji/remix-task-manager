import { attrs, css, type Handle, on } from 'remix/ui'
import { theme } from 'remix/ui/theme'
import { layoutSpring } from '../lib/animations'
import type { FilterType } from '../types'

interface Props {
  current: FilterType
  onChange: (filter: FilterType) => void
}

const FILTERS: FilterType[] = ['all', 'active', 'completed']

const buttonAttrs = attrs({ type: 'button' })

const containerCss = css({
  position: 'relative',
  display: 'flex',
  gap: theme.space.xs,
  marginBottom: theme.space.lg,
  padding: theme.space.xs,
  border: `1px solid ${theme.colors.border.default}`,
  borderRadius: theme.radius.lg,
  backgroundColor: theme.surface.lvl2,
})

const highlightCss = css({
  position: 'absolute',
  top: theme.space.xs,
  bottom: theme.space.xs,
  border: `1px solid ${theme.colors.border.default}`,
  borderRadius: theme.radius.md,
  backgroundColor: theme.surface.lvl1,
  boxShadow: theme.shadow.sm,
})

const buttonBaseCss = css({
  all: 'unset',
  boxSizing: 'border-box',
  position: 'relative',
  zIndex: '10',
  flex: '1 1 0',
  padding: `${theme.space.xs} ${theme.space.md}`,
  borderRadius: theme.radius.md,
  fontSize: theme.fontSize.md,
  fontWeight: theme.fontWeight.medium,
  textAlign: 'center',
  cursor: 'pointer',
  transition: 'color 150ms ease',
})

const buttonActiveCss = css({
  color: theme.colors.text.primary,
})

const buttonInactiveCss = css({
  color: theme.colors.text.muted,
  '&:hover': {
    color: theme.colors.text.primary,
  },
})

export default function TaskFilter(_handle: Handle<Props>) {
  return ({ current, onChange }: Props) => (
    <div mix={containerCss}>
      {/* スライドするハイライト */}
      {FILTERS.map(
        (filter) =>
          current === filter && (
            <div
              key="highlight"
              style={{
                width: 'calc((100% - 0.5rem) / 3)',
                left: `calc(${FILTERS.indexOf(filter)} * (100% - 0.5rem) / 3 + 0.25rem)`,
              }}
              mix={[highlightCss, layoutSpring()]}
            />
          ),
      )}
      {/* ボタン */}
      {FILTERS.map((filter) => (
        <button
          mix={[
            buttonAttrs,
            buttonBaseCss,
            current === filter ? buttonActiveCss : buttonInactiveCss,
            on('click', () => onChange(filter)),
          ]}
        >
          {filter.charAt(0).toUpperCase() + filter.slice(1)}
        </button>
      ))}
    </div>
  )
}
