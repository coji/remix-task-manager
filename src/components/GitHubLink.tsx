import { css } from "remix/ui";
import { theme } from "remix/ui/theme";

const linkCss = css({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: "36px",
  height: "32px",
  border: `1px solid ${theme.colors.border.default}`,
  backgroundColor: theme.surface.lvl2,
  color: theme.colors.text.muted,
  borderRadius: theme.radius.lg,
  transition: "all 150ms ease",
  "&:hover": {
    borderColor: theme.colors.border.strong,
    backgroundColor: theme.surface.lvl1,
    color: theme.colors.text.primary,
  },
});

const iconCss = css({
  width: "20px",
  height: "20px",
  fill: "currentColor",
});

const srOnlyCss = css({
  position: "absolute",
  width: "1px",
  height: "1px",
  padding: "0",
  margin: "-1px",
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: "0",
});

export default function GitHubLink() {
  return () => (
    <a
      href="https://github.com/coji/remix-task-manager"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="GitHub Repository"
      mix={linkCss}
    >
      <span mix={srOnlyCss}>GitHub Repository</span>
      <svg viewBox="0 0 24 24" aria-hidden="true" mix={iconCss}>
        <path
          fill-rule="evenodd"
          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
          clip-rule="evenodd"
        />
      </svg>
    </a>
  );
}
