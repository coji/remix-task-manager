import { css, type Handle, on, ref } from "remix/ui";
import type { Task } from "../types";
import TaskItem from "./TaskItem";

const listCss = css({
  margin: "0",
  padding: "0",
  listStyle: "none",
});

interface Props {
  tasks: Task[];
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onEdit: (id: number, title: string) => void;
}

export default function TaskList(_handle: Handle<Props>) {
  let listEl: HTMLUListElement | null = null;

  const moveFocus = (direction: 1 | -1) => {
    if (!listEl) return;
    const items = listEl.querySelectorAll<HTMLLIElement>("li[tabindex]");
    const currentIndex = Array.from(items).indexOf(document.activeElement as HTMLLIElement);
    const nextIndex = currentIndex + direction;
    if (nextIndex >= 0 && nextIndex < items.length) {
      items[nextIndex]?.focus();
    }
  };

  return ({ tasks, onToggle, onDelete, onEdit }: Props) => (
    <ul
      mix={[
        listCss,
        ref((el) => {
          listEl = el as HTMLUListElement;
        }),
        on("keydown", (e) => {
          // 行 (li) にフォーカスが当たっているときだけ拾う。子の input
          // 編集中などにキャレット移動を奪わないため。
          const target = e.target as HTMLElement | null;
          if (target?.tagName !== "LI") return;
          if (e.key === "ArrowUp") {
            e.preventDefault();
            moveFocus(-1);
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            moveFocus(1);
          }
        }),
      ]}
    >
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </ul>
  );
}
