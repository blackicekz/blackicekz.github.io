#!/usr/bin/env python3
"""Проверка репозитория перед коммитом. Только стандартная библиотека Python 3.8+.

Запуск из любой папки репозитория:  python3 scripts/check.py
Код выхода 0 — ошибок нет, 1 — есть ошибки. Предупреждения на код не влияют.
"""
import json
import re
import shutil
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
BINARY_EXT = {".png", ".jpg", ".jpeg", ".gif", ".ico", ".webp", ".woff", ".woff2", ".ttf", ".eot", ".insv"}
TOUR_ASSETS = ("tour.js", "tour.css")
PANO_SIZE = (4096, 2048)

errors = []
warnings = []


def err(msg):
    errors.append(msg)


def warn(msg):
    warnings.append(msg)


def git(*args):
    res = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8")
    return res.stdout if res.returncode == 0 else None


def repo_files():
    """Отслеживаемые и новые (не игнорируемые) файлы, которые есть на диске."""
    out = git("ls-files", "--cached", "--others", "--exclude-standard")
    if out is None:
        sys.exit("check.py: нужен git и запуск внутри репозитория")
    return sorted({p for p in out.splitlines() if (ROOT / p).is_file()})


def is_vendor(path):
    return "/vendor/" in "/" + path or path.endswith(".min.js") or path.endswith(".min.css")


# --- окончания строк ---------------------------------------------------------

def check_line_endings():
    """CRLF в рабочей копии не страшен: .gitattributes переведёт его в LF при git add.
    Ошибка — только если CRLF попал в индекс (например, .gitattributes обошли или удалили)."""
    if not (ROOT / ".gitattributes").exists():
        err(".gitattributes отсутствует: он задаёт LF для всех текстовых файлов")
    for line in (git("ls-files", "--eol") or "").splitlines():
        index_eol, path = line.split()[0], line.split("\t", 1)[-1]
        if index_eol in ("i/crlf", "i/mixed"):
            err(f"{path}: в индексе окончания строк {index_eol[2:].upper()}, нужны LF — выполни git add --renormalize {path}")


# --- JSON / YAML -------------------------------------------------------------

def check_data_files(files):
    try:
        import yaml  # PyYAML есть не везде, поэтому проверка необязательная
    except ImportError:
        yaml = None
    skipped_yaml = False
    for p in files:
        suffix = Path(p).suffix.lower()
        text = None
        if suffix in {".json", ".webmanifest", ".yml", ".yaml"}:
            text = (ROOT / p).read_text(encoding="utf-8")
        if suffix in {".json", ".webmanifest"}:
            try:
                json.loads(text)
            except ValueError as e:
                err(f"{p}: неверный JSON: {e}")
        elif suffix in {".yml", ".yaml"}:
            if yaml is None:
                skipped_yaml = True
                continue
            try:
                yaml.safe_load(text)
            except yaml.YAMLError as e:
                err(f"{p}: неверный YAML: {e}")
    if skipped_yaml:
        warn("YAML не проверен: нет модуля PyYAML (pip install pyyaml)")


# --- JavaScript --------------------------------------------------------------

def check_js(files):
    node = shutil.which("node")
    own_js = [p for p in files if p.endswith(".js") and not is_vendor(p) and p != "js/plugins.js"]
    if not node:
        warn("Синтаксис JS не проверен: нет node")
        return
    for p in own_js:
        res = subprocess.run([node, "--check", str(ROOT / p)], capture_output=True, text=True)
        if res.returncode != 0:
            err(f"{p}: ошибка синтаксиса JS\n{res.stderr.strip()}")


# --- локальные ссылки в HTML ---------------------------------------------------

class RefCollector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name in ("src", "href") and value:
                self.refs.append((self.getpos()[0], value))


def check_html_refs(files):
    for p in files:
        if not p.endswith(".html") or is_vendor(p):
            continue
        parser = RefCollector()
        parser.feed((ROOT / p).read_text(encoding="utf-8"))
        base = (ROOT / p).parent
        for line, ref in parser.refs:
            parts = urlsplit(ref)
            if parts.scheme or ref.startswith(("//", "#")) or "{{" in ref:
                continue
            path = unquote(parts.path)
            if not path:
                continue
            target = (ROOT / path.lstrip("/")) if path.startswith("/") else (base / path)
            if path.endswith("/"):
                target = target / "index.html"
            if not target.exists() and not target.with_suffix(".md").exists():
                err(f"{p}:{line}: ссылка на несуществующий файл: {ref}")


# --- версии ?v= у файлов тура --------------------------------------------------

def tour_versions(html):
    return {name: m.group(1) for name in TOUR_ASSETS
            for m in [re.search(re.escape(name) + r"\?v=([\w.-]+)", html)] if m}


def check_tour_cache_bust():
    base = None
    for ref in ("origin/main", "main"):
        base = git("merge-base", "HEAD", ref)
        if base:
            base = base.strip()
            break
    if not base:
        warn("Версии ?v= тура не проверены: не найдена ветка main")
        return
    changed = set((git("diff", "--name-only", base) or "").split())
    changed |= set((git("ls-files", "--others", "--exclude-standard", "tour") or "").split())
    old_html = git("show", f"{base}:tour/index.html")
    index = ROOT / "tour" / "index.html"
    if old_html is None or not index.exists():
        return
    old, new = tour_versions(old_html), tour_versions(index.read_text(encoding="utf-8"))
    for name in TOUR_ASSETS:
        if f"tour/{name}" in changed and name in new and old.get(name) == new[name]:
            err(f"tour/{name} изменён, но в tour/index.html осталось {name}?v={new[name]} — увеличь версию")


# --- панорамы тура -------------------------------------------------------------

def jpeg_info(data):
    """Возвращает (есть_ли_EXIF, (ширина, высота) или None)."""
    has_exif, size, i = False, None, 2
    while i + 4 <= len(data) and data[i] == 0xFF:
        marker = data[i + 1]
        if marker in (0xD8, 0x01) or 0xD0 <= marker <= 0xD7:
            i += 2
            continue
        length = int.from_bytes(data[i + 2:i + 4], "big")
        segment = data[i + 4:i + 2 + length]
        if marker == 0xE1 and segment.startswith(b"Exif\0"):
            has_exif = True
        elif marker in (0xC0, 0xC1, 0xC2) and len(segment) >= 5:
            size = (int.from_bytes(segment[3:5], "big"), int.from_bytes(segment[1:3], "big"))
        if marker == 0xDA:
            break
        i += 2 + length
    return has_exif, size


def check_panoramas(files):
    for p in files:
        if not (p.startswith("tour/img/") and p.lower().endswith((".jpg", ".jpeg"))):
            continue
        data = (ROOT / p).read_bytes()
        if not data.startswith(b"\xff\xd8"):
            err(f"{p}: не JPEG")
            continue
        has_exif, size = jpeg_info(data)
        if has_exif:
            err(f"{p}: в файле есть EXIF (может содержать GPS) — пересохрани без метаданных")
        if size and size != PANO_SIZE:
            warn(f"{p}: размер {size[0]}×{size[1]}, ожидается {PANO_SIZE[0]}×{PANO_SIZE[1]}")
        if len(data) > 2 * 1024 * 1024:
            warn(f"{p}: {len(data) // 1024} КБ — тяжеловато для веба")


def main():
    files = repo_files()
    check_line_endings()
    check_data_files(files)
    check_js(files)
    check_html_refs(files)
    check_tour_cache_bust()
    check_panoramas(files)

    for w in warnings:
        print(f"предупреждение: {w}")
    for e in errors:
        print(f"ОШИБКА: {e}")
    if errors:
        print(f"\nОшибок: {len(errors)}")
        return 1
    print("Проверка пройдена" + (f", предупреждений: {len(warnings)}" if warnings else ""))
    return 0


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
