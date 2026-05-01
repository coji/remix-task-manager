import { addEventListeners, createRoot, css, type Handle } from 'remix/ui'
import { RMX_01, RMX_01_GLYPHS, theme } from 'remix/ui/theme'
import './app.css'
import GitHubLink from './components/GitHubLink'
import MinRepro from './components/MinRepro'
import TaskFilter from './components/TaskFilter'
import TaskFooter from './components/TaskFooter'
import TaskInput from './components/TaskInput'
import TaskList from './components/TaskList'
import ThemeProvider from './components/ThemeProvider'
import ThemeToggle from './components/ThemeToggle'
import { RMX_01_DARK } from './lib/theme'
import { TaskViewModel } from './stores/TaskViewModel'

const containerCss = css({
  marginInline: 'auto',
  maxWidth: '560px',
  paddingInline: theme.space.lg,
  paddingTop: theme.space.xl,
  paddingBottom: theme.space.xxl,
})

const cardCss = css({
  border: `1px solid ${theme.colors.border.default}`,
  borderRadius: theme.radius.xl,
  backgroundColor: theme.surface.lvl0,
  boxShadow: theme.shadow.lg,
  backdropFilter: 'blur(14px)',
})

const headerCss = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingInline: theme.space.lg,
  paddingTop: theme.space.md,
  paddingBottom: theme.space.sm,
})

const titleCss = css({
  margin: '0',
  fontSize: theme.fontSize.xl,
  fontWeight: theme.fontWeight.semibold,
  letterSpacing: '-0.03em',
  color: theme.colors.text.primary,
})

const headerActionsCss = css({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space.sm,
})

const bodyCss = css({
  paddingInline: theme.space.lg,
  paddingTop: theme.space.xs,
  paddingBottom: theme.space.lg,
})

const loadingCss = css({
  textAlign: 'center',
  fontSize: theme.fontSize.md,
  color: theme.colors.text.muted,
})

function App(handle: Handle) {
  const vm = new TaskViewModel()

  // 変更を購読
  addEventListeners(vm, handle.signal, { change: () => handle.update() })

  // 初期ロード
  vm.load()

  return () => (
    <ThemeProvider>
      <RMX_01 />
      <RMX_01_DARK />
      <RMX_01_GLYPHS />
      <div mix={containerCss}>
        <div mix={cardCss}>
          <div mix={headerCss}>
            <h1 mix={titleCss}>Remix Task Manager</h1>
            <div mix={headerActionsCss}>
              <GitHubLink />
              <ThemeToggle />
            </div>
          </div>
          <MinRepro />
          <div mix={bodyCss}>
            {vm.isLoading ? (
              <p mix={loadingCss}>読み込み中...</p>
            ) : (
              <>
                <TaskInput onAdd={(title) => vm.addTask(title)} />
                <TaskFilter
                  current={vm.filter}
                  onChange={(f) => vm.setFilter(f)}
                />
                <TaskList
                  tasks={vm.filteredTasks}
                  onToggle={(id) => vm.toggleTask(id)}
                  onDelete={(id) => vm.deleteTask(id)}
                  onEdit={(id, title) => vm.editTask(id, title)}
                />

                {vm.tasks.length > 0 && (
                  <TaskFooter
                    activeCount={vm.activeCount}
                    hasCompleted={vm.hasCompleted}
                    onClearCompleted={() => vm.clearCompleted()}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </ThemeProvider>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
