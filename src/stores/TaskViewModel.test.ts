import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { TaskViewModel } from './TaskViewModel'

function makeVM(initial: Array<{ title: string; completed?: boolean }> = []) {
  const vm = new TaskViewModel()
  vm.isLoading = false
  for (const t of initial) {
    vm.addTask(t.title)
    if (t.completed) {
      const last = vm.tasks[vm.tasks.length - 1]
      if (last) vm.toggleTask(last.id)
    }
  }
  return vm
}

describe('TaskViewModel', () => {
  describe('addTask', () => {
    it('appends a new active task and assigns a unique id', () => {
      const vm = makeVM()
      vm.addTask('first')
      vm.addTask('second')

      assert.equal(vm.tasks.length, 2)
      assert.equal(vm.tasks[0].title, 'first')
      assert.equal(vm.tasks[0].completed, false)
      assert.notEqual(vm.tasks[0].id, vm.tasks[1].id)
    })

    it('emits change event', () => {
      const vm = makeVM()
      let count = 0
      vm.addEventListener('change', () => count++)
      vm.addTask('a')
      assert.equal(count, 1)
    })
  })

  describe('toggleTask', () => {
    it('flips the completed flag', () => {
      const vm = makeVM([{ title: 'a' }])
      const id = vm.tasks[0].id
      vm.toggleTask(id)
      assert.equal(vm.tasks[0].completed, true)
      vm.toggleTask(id)
      assert.equal(vm.tasks[0].completed, false)
    })

    it('is a no-op for unknown id', () => {
      const vm = makeVM([{ title: 'a' }])
      vm.toggleTask(9999)
      assert.equal(vm.tasks[0].completed, false)
    })
  })

  describe('deleteTask', () => {
    it('removes the task by id', () => {
      const vm = makeVM([{ title: 'a' }, { title: 'b' }])
      const id = vm.tasks[0].id
      vm.deleteTask(id)
      assert.equal(vm.tasks.length, 1)
      assert.equal(vm.tasks[0].title, 'b')
    })
  })

  describe('editTask', () => {
    it('updates the title', () => {
      const vm = makeVM([{ title: 'a' }])
      vm.editTask(vm.tasks[0].id, 'updated')
      assert.equal(vm.tasks[0].title, 'updated')
    })
  })

  describe('filteredTasks', () => {
    it('returns active tasks only when filter is "active"', () => {
      const vm = makeVM([
        { title: 'open' },
        { title: 'done', completed: true },
      ])
      vm.setFilter('active')
      assert.equal(vm.filteredTasks.length, 1)
      assert.equal(vm.filteredTasks[0].title, 'open')
    })

    it('returns completed tasks only when filter is "completed"', () => {
      const vm = makeVM([
        { title: 'open' },
        { title: 'done', completed: true },
      ])
      vm.setFilter('completed')
      assert.equal(vm.filteredTasks.length, 1)
      assert.equal(vm.filteredTasks[0].title, 'done')
    })

    it('returns all tasks when filter is "all"', () => {
      const vm = makeVM([
        { title: 'open' },
        { title: 'done', completed: true },
      ])
      vm.setFilter('all')
      assert.equal(vm.filteredTasks.length, 2)
    })
  })

  describe('activeCount / hasCompleted', () => {
    it('counts only active tasks', () => {
      const vm = makeVM([
        { title: 'a' },
        { title: 'b', completed: true },
        { title: 'c' },
      ])
      assert.equal(vm.activeCount, 2)
      assert.equal(vm.hasCompleted, true)
    })

    it('hasCompleted is false when nothing is done', () => {
      const vm = makeVM([{ title: 'a' }])
      assert.equal(vm.hasCompleted, false)
    })
  })

  describe('clearCompleted', () => {
    it('drops completed tasks and keeps active ones', () => {
      const vm = makeVM([
        { title: 'a' },
        { title: 'b', completed: true },
        { title: 'c', completed: true },
        { title: 'd' },
      ])
      vm.clearCompleted()
      assert.equal(vm.tasks.length, 2)
      assert.deepEqual(
        vm.tasks.map((t) => t.title),
        ['a', 'd'],
      )
    })
  })
})
