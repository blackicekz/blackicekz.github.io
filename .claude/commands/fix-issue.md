---
description: Доработать Issue из GitHub и открыть PR
argument-hint: <номер Issue>
---

Доработай Issue #$ARGUMENTS по разделу «Работа над Issue» из AGENTS.md (N = $ARGUMENTS, ветка `claude/issue-$ARGUMENTS-…`).

Дополнительно, так как ты работаешь у меня на компьютере:

- Перед созданием ветки проверь, что рабочее дерево чистое (`git status`). Если нет, остановись и спроси меня.
- Вопросы по задаче не публикуй в Issue сам: покажи их мне.
- После коммита покажи `git diff --stat main...HEAD` и вывод `python scripts/check.py`. Пушить ветку и открывать PR (`gh pr create`) можно только после моего согласия.
