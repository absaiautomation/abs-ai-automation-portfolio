#!/usr/bin/env python3
"""
ABS Assistant Bot
-----------------
Ek professional Python bot jo browser par bhi kaam karta hai
aur laptop system par bhi.

Sirf Python standard library use hoti hai, is liye koi pip install
nahi karna parta.

Run:
    python abs_bot.py            -> window (GUI) khulegi
    python abs_bot.py --console  -> console / terminal mode
"""

import datetime
import os
import platform
import re
import shutil
import subprocess
import sys
import urllib.parse
import urllib.request
import webbrowser
from html import unescape
from pathlib import Path

BOT_NAME = "ABS Assistant Bot"
BRAND = "ABS AI Automation"
OWNER = "Muhammad Abubakkar Siddiqui"

HOME = Path.home()
BOT_FOLDER = HOME / "ABS Assistant Bot"
NOTES_FILE = BOT_FOLDER / "notes.txt"
SCREENSHOT_FOLDER = HOME / "Pictures" / "ABS Bot Screenshots"

WEBSITES = {
    "fiverr": "https://www.fiverr.com/",
    "upwork": "https://www.upwork.com/",
    "youtube": "https://www.youtube.com/",
    "google": "https://www.google.com/",
    "gmail": "https://mail.google.com/",
    "facebook": "https://www.facebook.com/",
    "instagram": "https://www.instagram.com/",
    "linkedin": "https://www.linkedin.com/",
    "whatsapp": "https://web.whatsapp.com/",
    "chatgpt": "https://chatgpt.com/",
    "n8n": "https://n8n.io/",
    "zapier": "https://zapier.com/",
    "make": "https://www.make.com/",
}

# Windows par built-in apps
WINDOWS_APPS = {
    "notepad": "notepad.exe",
    "calculator": "calc.exe",
    "calc": "calc.exe",
    "paint": "mspaint.exe",
    "explorer": "explorer.exe",
    "file explorer": "explorer.exe",
    "chrome": "chrome.exe",
    "edge": "msedge.exe",
    "wordpad": "wordpad.exe",
    "snipping": "SnippingTool.exe",
    "snipping tool": "SnippingTool.exe",
}

HELP_TEXT = """Main ye kaam kar sakta hoon. Command Roman Urdu ya English mein likho:

BROWSER TASKS
- fiverr kholo
- upwork kholo
- youtube kholo
- gmail kholo
- google par n8n automation search karo
- search AI voice agent
- website kholo example.com
- title batao https://example.com

SYSTEM TASKS
- time batao
- date batao
- system info
- disk space batao
- files dikhao
- desktop files dikhao
- downloads files dikhao
- documents files dikhao
- folder banao My Project
- rename old.txt to new.txt
- screenshot lo
- notepad kholo
- calculator kholo
- paint kholo
- note likho Kal client ko follow up karna hai
- notes dikhao

GENERAL
- help
- clear
- exit
"""


def ensure_bot_folder():
    BOT_FOLDER.mkdir(parents=True, exist_ok=True)
    return BOT_FOLDER


def format_bytes(size):
    for unit in ("B", "KB", "MB", "GB", "TB"):
        if size < 1024:
            return f"{size:.1f} {unit}"
        size /= 1024
    return f"{size:.1f} PB"


def clean_command(command):
    return " ".join((command or "").strip().split())


def open_website(name_or_url):
    value = clean_command(name_or_url).lower()
    url = WEBSITES.get(value)
    if not url:
        url = name_or_url.strip()
        if not re.match(r"^https?://", url, re.IGNORECASE):
            url = "https://" + url
    webbrowser.open(url)
    return f"Theek hai, browser mein khol diya hai:\n{url}"


def google_search(query):
    query = clean_command(query)
    if not query:
        return "Search ke liye kuch likho. Maslan: google par n8n search karo"
    url = "https://www.google.com/search?q=" + urllib.parse.quote_plus(query)
    webbrowser.open(url)
    return f"Google par search kar diya hai: {query}\n{url}"


def fetch_page_info(url):
    value = clean_command(url)
    if not value:
        return "Website ka address likho. Maslan: title batao example.com"
    if not re.match(r"^https?://", value, re.IGNORECASE):
        value = "https://" + value
    try:
        request = urllib.request.Request(
            value,
            headers={"User-Agent": "Mozilla/5.0 ABS Assistant Bot"},
        )
        with urllib.request.urlopen(request, timeout=12) as response:
            raw = response.read(300000)
            charset = response.headers.get_content_charset() or "utf-8"
        page = raw.decode(charset, errors="ignore")
    except Exception as error:
        return f"Maazrat, ye website nahi khul saki.\nWajah: {error}"

    title_match = re.search(r"<title[^>]*>(.*?)</title>", page, re.I | re.S)
    title = "Title nahi mila"
    if title_match:
        title = unescape(re.sub(r"\s+", " ", title_match.group(1))).strip()

    text = re.sub(r"<script.*?</script>|<style.*?</style>", " ", page, flags=re.I | re.S)
    text = re.sub(r"<[^>]+>", " ", text)
    text = unescape(re.sub(r"\s+", " ", text)).strip()
    preview = text[:500] + ("..." if len(text) > 500 else "")
    return f"Website: {value}\nTitle: {title}\n\nShuru ka text:\n{preview}"


def system_info():
    now = datetime.datetime.now()
    total, used, free = shutil.disk_usage(HOME)
    lines = [
        f"Bot: {BOT_NAME} ({BRAND})",
        f"User: {OWNER}",
        f"Computer user: {os.environ.get('USERNAME') or os.environ.get('USER') or 'Unknown'}",
        f"System: {platform.system()} {platform.release()}",
        f"Machine: {platform.machine()}",
        f"Python: {platform.python_version()}",
        f"Date: {now.strftime('%d %B %Y')}",
        f"Time: {now.strftime('%I:%M:%S %p')}",
        f"Home folder: {HOME}",
        f"Disk total: {format_bytes(total)}",
        f"Disk used: {format_bytes(used)}",
        f"Disk free: {format_bytes(free)}",
    ]
    return "\n".join(lines)


def resolve_folder(name):
    key = clean_command(name).lower()
    folders = {
        "": HOME,
        "home": HOME,
        "desktop": HOME / "Desktop",
        "downloads": HOME / "Downloads",
        "download": HOME / "Downloads",
        "documents": HOME / "Documents",
        "document": HOME / "Documents",
        "pictures": HOME / "Pictures",
        "picture": HOME / "Pictures",
    }
    if key in folders:
        return folders[key]
    candidate = Path(name).expanduser()
    if not candidate.is_absolute():
        candidate = HOME / candidate
    return candidate


def list_files(folder_name=""):
    folder = resolve_folder(folder_name)
    if not folder.exists():
        return f"Ye folder nahi mila:\n{folder}"
    if not folder.is_dir():
        return f"Ye folder nahi, file hai:\n{folder}"
    try:
        items = sorted(folder.iterdir(), key=lambda p: (not p.is_dir(), p.name.lower()))
    except Exception as error:
        return f"Folder nahi khul saka. Wajah: {error}"

    if not items:
        return f"Folder khali hai:\n{folder}"

    lines = [f"Folder: {folder}", f"Total items: {len(items)}", ""]
    for item in items[:60]:
        kind = "[Folder]" if item.is_dir() else "[File]"
        size = ""
        if item.is_file():
            try:
                size = " - " + format_bytes(item.stat().st_size)
            except OSError:
                size = ""
        lines.append(f"{kind} {item.name}{size}")
    if len(items) > 60:
        lines.append(f"... aur {len(items) - 60} items hain.")
    return "\n".join(lines)


def make_folder(name):
    name = clean_command(name)
    if not name:
        return "Folder ka naam likho. Maslan: folder banao My Project"
    safe_name = re.sub(r'[<>:"/\\|?*]', "", name).strip()
    if not safe_name:
        return "Folder ka naam theek nahi hai. Doosra naam likho."
    folder = HOME / "Desktop" / safe_name
    if not (HOME / "Desktop").exists():
        folder = HOME / safe_name
    folder.mkdir(parents=True, exist_ok=True)
    return f"Folder ban gaya hai:\n{folder}"


def rename_file(old_name, new_name):
    old_name = clean_command(old_name).strip('"')
    new_name = clean_command(new_name).strip('"')
    if not old_name or not new_name:
        return "Is tarah likho: rename old.txt to new.txt"

    candidates = [Path(old_name).expanduser(), HOME / old_name, HOME / "Desktop" / old_name]
    source = next((p for p in candidates if p.exists()), None)
    if source is None:
        return (
            "File nahi mili. File ka pura naam likho, ya pehle "
            "'desktop files dikhao' likh kar naam check kar lo."
        )
    target = source.with_name(new_name)
    if target.exists():
        return f"Is naam ki file pehle se hai:\n{target}"
    source.rename(target)
    return f"File rename ho gayi hai:\n{source.name} -> {target.name}\n{target}"


def take_screenshot():
    SCREENSHOT_FOLDER.mkdir(parents=True, exist_ok=True)
    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    output = SCREENSHOT_FOLDER / f"abs-screenshot-{stamp}.png"

    if platform.system() != "Windows":
        return (
            "Screenshot wala feature Windows laptop ke liye banaya gaya hai. "
            "Is system par screenshot nahi liya gaya."
        )

    # Windows built-in PowerShell + .NET, koi extra library nahi chahiye.
    script = (
        "Add-Type -AssemblyName System.Windows.Forms; "
        "Add-Type -AssemblyName System.Drawing; "
        "$bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds; "
        "$bitmap = New-Object System.Drawing.Bitmap $bounds.Width, $bounds.Height; "
        "$graphics = [System.Drawing.Graphics]::FromImage($bitmap); "
        "$graphics.CopyFromScreen($bounds.Location, [System.Drawing.Point]::Empty, $bounds.Size); "
        f"$bitmap.Save('{output}'); "
        "$graphics.Dispose(); $bitmap.Dispose();"
    )
    try:
        result = subprocess.run(
            ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", script],
            capture_output=True,
            text=True,
            timeout=30,
        )
    except Exception as error:
        return f"Screenshot nahi liya ja saka. Wajah: {error}"

    if result.returncode == 0 and output.exists():
        return f"Screenshot save ho gaya hai:\n{output}"
    detail = (result.stderr or result.stdout or "").strip()
    return "Screenshot nahi liya ja saka." + (f"\nWajah: {detail}" if detail else "")


def open_app(app_name):
    key = clean_command(app_name).lower()
    if platform.system() != "Windows":
        return "App kholne wala feature Windows laptop ke liye hai."
    program = WINDOWS_APPS.get(key)
    if not program:
        return (
            "Ye app meri list mein nahi hai. Ye try karo: "
            "notepad kholo, calculator kholo, paint kholo, explorer kholo."
        )
    try:
        subprocess.Popen([program])
    except Exception as error:
        return f"{key.title()} nahi khul saka. Wajah: {error}"
    return f"Theek hai, {key.title()} khol diya hai."


def save_note(text):
    text = clean_command(text)
    if not text:
        return "Note mein kya likhna hai? Maslan: note likho Kal follow up karna hai"
    ensure_bot_folder()
    stamp = datetime.datetime.now().strftime("%d-%m-%Y %I:%M %p")
    with NOTES_FILE.open("a", encoding="utf-8") as file:
        file.write(f"[{stamp}] {text}\n")
    return f"Note save ho gaya hai:\n{text}\n\nFile: {NOTES_FILE}"


def show_notes():
    if not NOTES_FILE.exists():
        return "Abhi koi note save nahi hai."
    text = NOTES_FILE.read_text(encoding="utf-8", errors="ignore").strip()
    return text or "Abhi koi note save nahi hai."


def handle_command(command):
    """Ek command lo aur Roman Urdu jawab wapas karo."""
    original = clean_command(command)
    text = original.lower()

    if not text:
        return "Kuch likho, ya 'help' likho taake commands nazar aayen."

    if text in ("help", "madad", "commands", "command list"):
        return HELP_TEXT

    if text in ("exit", "quit", "band karo", "bye"):
        return "__EXIT__"

    if text in ("clear", "saaf karo"):
        return "__CLEAR__"

    if "time" in text or "waqt" in text:
        now = datetime.datetime.now()
        return f"Abhi time hai: {now.strftime('%I:%M:%S %p')}"

    if "date" in text or "tareekh" in text or "din batao" in text:
        now = datetime.datetime.now()
        return f"Aaj ki date hai: {now.strftime('%A, %d %B %Y')}"

    if "system info" in text or "computer info" in text or "laptop info" in text:
        return system_info()

    if "disk" in text or "space" in text or "storage" in text:
        total, used, free = shutil.disk_usage(HOME)
        return (
            f"Disk total: {format_bytes(total)}\n"
            f"Used: {format_bytes(used)}\n"
            f"Free: {format_bytes(free)}"
        )

    if "screenshot" in text:
        return take_screenshot()

    # Google search: google par X search karo / search X
    match = re.match(r"google (?:par|pe|mein) (.+?) search(?: karo)?$", text)
    if match:
        return google_search(match.group(1))
    match = re.match(r"search (.+)$", text)
    if match:
        return google_search(match.group(1))

    # Website title/text
    match = re.match(r"(?:title batao|page batao|website info) (.+)$", original, re.I)
    if match:
        return fetch_page_info(match.group(1))

    # Folder banana
    match = re.match(r"(?:folder banao|folder bana do|create folder) (.+)$", original, re.I)
    if match:
        return make_folder(match.group(1))

    # Rename
    match = re.match(r"rename (.+?) (?:to|ko) (.+)$", original, re.I)
    if match:
        return rename_file(match.group(1), match.group(2))

    # Notes
    match = re.match(r"(?:note likho|note save karo|yaad rakho) (.+)$", original, re.I)
    if match:
        return save_note(match.group(1))
    if text in ("notes dikhao", "note dikhao", "notes batao"):
        return show_notes()

    # Files list
    match = re.match(
        r"(?:(desktop|downloads?|documents?|pictures?|home) )?"
        r"(?:files dikhao|files batao|folder dikhao|list files)$",
        text,
    )
    if match:
        return list_files(match.group(1) or "")

    # Apps kholna
    match = re.match(r"(.+?) (?:kholo|khol do|open karo|chalao)$", text)
    if match:
        target = match.group(1).strip()
        if target in WINDOWS_APPS:
            return open_app(target)
        if target in WEBSITES:
            return open_website(target)
        if "." in target and " " not in target:
            return open_website(target)
        return (
            f"'{target}' samajh nahi aaya. 'help' likho, "
            "wahan saari commands di hui hain."
        )

    match = re.match(r"(?:website kholo|site kholo|open) (.+)$", original, re.I)
    if match:
        return open_website(match.group(1))

    if text in WEBSITES:
        return open_website(text)

    return (
        "Maazrat, ye command samajh nahi aayi.\n"
        "'help' likho, main saari commands bata dunga.\n"
        "Maslan: fiverr kholo, time batao, files dikhao, screenshot lo."
    )


def run_console():
    print("=" * 58)
    print(f"  {BOT_NAME} - {BRAND}")
    print(f"  {OWNER}")
    print("  Command likho. Commands dekhne ke liye: help")
    print("  Band karne ke liye: exit")
    print("=" * 58)
    while True:
        try:
            command = input("\nAap: ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\nBot: Allah Hafiz!")
            break
        answer = handle_command(command)
        if answer == "__EXIT__":
            print("Bot: Allah Hafiz! Dobara zaroor use karna.")
            break
        if answer == "__CLEAR__":
            os.system("cls" if platform.system() == "Windows" else "clear")
            continue
        print(f"\nBot:\n{answer}")


def run_gui():
    import tkinter as tk
    from tkinter import scrolledtext

    navy = "#0B1F3A"
    navy_light = "#132E52"
    gold = "#D4AF37"
    white = "#FFFFFF"
    soft = "#EAF0F8"

    root = tk.Tk()
    root.title(f"{BOT_NAME} - {BRAND}")
    root.geometry("760x620")
    root.minsize(640, 520)
    root.configure(bg=navy)

    header = tk.Frame(root, bg=navy)
    header.pack(fill="x", padx=18, pady=(16, 8))

    tk.Label(
        header,
        text="ABS ASSISTANT BOT",
        bg=navy,
        fg=gold,
        font=("Segoe UI", 22, "bold"),
    ).pack(anchor="w")
    tk.Label(
        header,
        text="Browser + System Assistant  |  ABS AI Automation",
        bg=navy,
        fg=soft,
        font=("Segoe UI", 11),
    ).pack(anchor="w", pady=(2, 0))
    tk.Label(
        header,
        text=OWNER,
        bg=navy,
        fg=white,
        font=("Segoe UI", 10, "bold"),
    ).pack(anchor="w", pady=(4, 0))

    output = scrolledtext.ScrolledText(
        root,
        bg=white,
        fg="#10233F",
        font=("Segoe UI", 11),
        wrap="word",
        relief="flat",
        padx=12,
        pady=12,
    )
    output.pack(fill="both", expand=True, padx=18, pady=10)
    output.insert(
        "end",
        "Assalamu Alaikum! Main ABS Assistant Bot hoon.\n"
        "Main browser par bhi kaam karta hoon aur laptop system par bhi.\n\n"
        "Neeche command likho. Maslan:\n"
        "- fiverr kholo\n"
        "- google par n8n automation search karo\n"
        "- screenshot lo\n"
        "- time batao\n"
        "- files dikhao\n"
        "- help\n",
    )
    output.configure(state="disabled")

    entry_frame = tk.Frame(root, bg=navy)
    entry_frame.pack(fill="x", padx=18, pady=(0, 8))

    entry = tk.Entry(
        entry_frame,
        font=("Segoe UI", 12),
        relief="flat",
        bg=white,
        fg="#10233F",
    )
    entry.pack(side="left", fill="x", expand=True, ipady=9, padx=(0, 10))
    entry.focus_set()

    def show(text):
        output.configure(state="normal")
        output.insert("end", text)
        output.see("end")
        output.configure(state="disabled")

    def send_command(command=None):
        command = clean_command(command if command is not None else entry.get())
        if not command:
            return
        entry.delete(0, "end")
        answer = handle_command(command)
        if answer == "__EXIT__":
            root.destroy()
            return
        if answer == "__CLEAR__":
            output.configure(state="normal")
            output.delete("1.0", "end")
            output.configure(state="disabled")
            return
        show(f"\n\nAap: {command}\nBot:\n{answer}\n")

    send_button = tk.Button(
        entry_frame,
        text="BHEJO",
        command=lambda: send_command(),
        bg=gold,
        fg=navy,
        activebackground="#E6C65C",
        activeforeground=navy,
        font=("Segoe UI", 11, "bold"),
        relief="flat",
        padx=22,
        pady=8,
        cursor="hand2",
    )
    send_button.pack(side="right")
    entry.bind("<Return>", lambda event: send_command())

    quick = tk.Frame(root, bg=navy)
    quick.pack(fill="x", padx=18, pady=(2, 16))

    quick_commands = [
        ("Help", "help"),
        ("Fiverr", "fiverr kholo"),
        ("Upwork", "upwork kholo"),
        ("Screenshot", "screenshot lo"),
        ("Time", "time batao"),
        ("Files", "files dikhao"),
        ("System Info", "system info"),
    ]
    for label, command in quick_commands:
        tk.Button(
            quick,
            text=label,
            command=lambda c=command: send_command(c),
            bg=navy_light,
            fg=white,
            activebackground=gold,
            activeforeground=navy,
            font=("Segoe UI", 9, "bold"),
            relief="flat",
            padx=10,
            pady=6,
            cursor="hand2",
        ).pack(side="left", padx=(0, 7))

    root.mainloop()


def main():
    if "--console" in sys.argv or "-c" in sys.argv:
        run_console()
        return
    try:
        run_gui()
    except Exception:
        # Agar window na khule to console mode khud chal jayega.
        run_console()


if __name__ == "__main__":
    main()
