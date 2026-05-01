import { addEventListeners, type Handle, type RemixNode } from 'remix/ui'
import { ThemeStore } from '../stores/ThemeStore'

interface Props {
  children: RemixNode
}

export default function ThemeProvider(handle: Handle<Props, ThemeStore>) {
  const theme = new ThemeStore()
  handle.context.set(theme)

  // テーマ変更時に再レンダリング
  addEventListeners(theme, handle.signal, { change: () => handle.update() })

  return ({ children }: Props) => (
    <div class="text-text min-h-screen bg-(image:--app-bg) transition-colors duration-300">
      {children}
    </div>
  )
}
