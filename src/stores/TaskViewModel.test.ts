import { afterEach, describe, expect, it, vi } from "vitest";
import { TaskViewModel } from "./TaskViewModel";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function makeVM(initial: Array<{ title: string; completed?: boolean }> = []) {
  const vm = new TaskViewModel();
  vm.isLoading = false;
  for (const t of initial) {
    vm.addTask(t.title);
    if (t.completed) {
      const last = vm.tasks[vm.tasks.length - 1];
      if (last) vm.toggleTask(last.id);
    }
  }
  return vm;
}

describe("TaskViewModel", () => {
  describe("load", () => {
    it("populates tasks and clears loading on success", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: true,
          json: async () => ({
            tasks: [{ id: 1, title: "first", completed: false }],
            nextId: 2,
          }),
        }),
      );

      const vm = new TaskViewModel();
      let changes = 0;
      vm.addEventListener("change", () => changes++);

      await vm.load();

      expect(vm.isLoading).toBe(false);
      expect(vm.tasks.length).toBe(1);
      expect(vm.tasks[0].title).toBe("first");
      expect(vm.nextId).toBe(2);
      expect(changes).toBe(1);
    });

    it("clears loading and resets state on fetch failure", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network")));

      const vm = new TaskViewModel();
      let changes = 0;
      vm.addEventListener("change", () => changes++);

      await vm.load();

      expect(vm.isLoading).toBe(false);
      expect(vm.tasks).toEqual([]);
      expect(vm.nextId).toBe(1);
      expect(changes).toBe(1);
    });

    it("falls back when response is not ok", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) }),
      );

      const vm = new TaskViewModel();
      await vm.load();

      expect(vm.isLoading).toBe(false);
      expect(vm.tasks).toEqual([]);
    });
  });

  describe("addTask", () => {
    it("appends a new active task and assigns a unique id", () => {
      const vm = makeVM();
      vm.addTask("first");
      vm.addTask("second");

      expect(vm.tasks.length).toBe(2);
      expect(vm.tasks[0].title).toBe("first");
      expect(vm.tasks[0].completed).toBe(false);
      expect(vm.tasks[0].id).not.toBe(vm.tasks[1].id);
    });

    it("emits change event", () => {
      const vm = makeVM();
      let count = 0;
      vm.addEventListener("change", () => count++);
      vm.addTask("a");
      expect(count).toBe(1);
    });
  });

  describe("toggleTask", () => {
    it("flips the completed flag", () => {
      const vm = makeVM([{ title: "a" }]);
      const id = vm.tasks[0].id;
      vm.toggleTask(id);
      expect(vm.tasks[0].completed).toBe(true);
      vm.toggleTask(id);
      expect(vm.tasks[0].completed).toBe(false);
    });

    it("is a no-op for unknown id", () => {
      const vm = makeVM([{ title: "a" }]);
      vm.toggleTask(9999);
      expect(vm.tasks[0].completed).toBe(false);
    });
  });

  describe("deleteTask", () => {
    it("removes the task by id", () => {
      const vm = makeVM([{ title: "a" }, { title: "b" }]);
      const id = vm.tasks[0].id;
      vm.deleteTask(id);
      expect(vm.tasks.length).toBe(1);
      expect(vm.tasks[0].title).toBe("b");
    });
  });

  describe("editTask", () => {
    it("updates the title", () => {
      const vm = makeVM([{ title: "a" }]);
      vm.editTask(vm.tasks[0].id, "updated");
      expect(vm.tasks[0].title).toBe("updated");
    });
  });

  describe("filteredTasks", () => {
    it('returns active tasks only when filter is "active"', () => {
      const vm = makeVM([{ title: "open" }, { title: "done", completed: true }]);
      vm.setFilter("active");
      expect(vm.filteredTasks.length).toBe(1);
      expect(vm.filteredTasks[0].title).toBe("open");
    });

    it('returns completed tasks only when filter is "completed"', () => {
      const vm = makeVM([{ title: "open" }, { title: "done", completed: true }]);
      vm.setFilter("completed");
      expect(vm.filteredTasks.length).toBe(1);
      expect(vm.filteredTasks[0].title).toBe("done");
    });

    it('returns all tasks when filter is "all"', () => {
      const vm = makeVM([{ title: "open" }, { title: "done", completed: true }]);
      vm.setFilter("all");
      expect(vm.filteredTasks.length).toBe(2);
    });
  });

  describe("activeCount / hasCompleted", () => {
    it("counts only active tasks", () => {
      const vm = makeVM([{ title: "a" }, { title: "b", completed: true }, { title: "c" }]);
      expect(vm.activeCount).toBe(2);
      expect(vm.hasCompleted).toBe(true);
    });

    it("hasCompleted is false when nothing is done", () => {
      const vm = makeVM([{ title: "a" }]);
      expect(vm.hasCompleted).toBe(false);
    });
  });

  describe("clearCompleted", () => {
    it("drops completed tasks and keeps active ones", () => {
      const vm = makeVM([
        { title: "a" },
        { title: "b", completed: true },
        { title: "c", completed: true },
        { title: "d" },
      ]);
      vm.clearCompleted();
      expect(vm.tasks.length).toBe(2);
      expect(vm.tasks.map((t) => t.title)).toEqual(["a", "d"]);
    });
  });
});
