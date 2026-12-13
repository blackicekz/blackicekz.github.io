# Вебсайт Blackice.KZ

Мы — независимая лаборатория и сообщество IT энтузиастов в Алматы.

## Вклад

Инструкции как запустить на Windows

```shell
npx http-server .
```

Если получится дальше делать с Jekyll.

```shell
docker run --rm --volume="${PWD}:/srv/jekyll:Z" --publish 4100:4000 jekyll/jekyll jekyll serve --force-polling
```

## Агенты: Claude и Codex

Правила для ИИ-агентов — в [AGENTS.md](AGENTS.md) (Claude Code читает их через `CLAUDE.md`). Перед коммитом запускайте проверку:

```shell
python scripts/check.py
```

Issue можно поручить агенту Claude прямо в GitHub (метка `claude` или `@claude` в комментарии) или доработать локально в Claude Code или Codex. Подробности — в [docs/agents.md](docs/agents.md).
