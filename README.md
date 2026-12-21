# Krystal-Search

Krystal-Search is a lightning-fast, lightweight desktop utility application built with Go and Wails. It acts as an omnipresent command palette for your Linux system—allowing you to launch applications, locate files instantly, or execute quick terminal tasks from anywhere with a single keystroke.

---

## Features

* **Application Launcher:** Start typing the name of any installed app and hit `Enter` or click a result to open it immediately.
* **File & Folder Search:** Prefix your query with `f:` (e.g., `f:Documents`) or click the `f: files` hint to search your system storage directly.
* **Inline Terminal Execution:** Prefix your query with `t:` (e.g., `t:mkdir Projects`) or click the `t: commands` hint to run terminal commands inside the app.

## How It Works

* **Compact & Smooth:** Starts as a sleek floating search bar and expands smoothly as results appear.
* **Instant Access:** Press your custom shortcut (e.g., `Alt + Space` or `Ctrl + Alt + Space`) anytime to bring Krystal-Search to the front.
*(Note: You need to manually configure this—see [Step 2: Set Global Shortcut](#step-2-set-global-shortcut) below).*
* **Smart Auto-Hide:** Press `Escape` or click anywhere outside the search bar to hide it.

---

## Guided Tour & Screenshots


### 1. The Core App Launcher
<img width="1920" height="1080" alt="first_look" src="https://github.com/user-attachments/assets/3cf884b1-496c-4e88-b1da-7cc98d74be5d" />
<img width="1920" height="1080" alt="apps" src="https://github.com/user-attachments/assets/5352b657-cccc-469b-b519-2f8a0e2aa6aa" />


### 2. File Search Mode (`f:`)
<img width="1920" height="1080" alt="files_folder" src="https://github.com/user-attachments/assets/9d01e41d-687e-4240-b9be-cd61725fcdf8" />


### 3. Quick Terminal Commands (`t:`)
<img width="1920" height="1080" alt="terminal" src="https://github.com/user-attachments/assets/28023eec-f056-4fcd-8548-acf26792e4c2" />



---

## Installation

Download the latest package for your distro (`x86_64`) from the **[Releases](https://github.com/Ankit-692/Krystal-Search/releases)** page.

### Step 1: Install the Package

**Ubuntu / Debian-based (`.deb`):**
```bash
sudo apt update
sudo apt install ./Krystal-Search_0.1.0_amd64.deb
```

**Fedora / RHEL / Rocky / Alma (`.rpm`):**
```bash
sudo dnf install ./Krystal-Search-0.1.0-1.x86_64.rpm
```
*(On RHEL / Rocky / Alma, enable EPEL if `wmctrl` isn't available in default repos.)*

**openSUSE (`.rpm`):**
```bash
sudo zypper install ./Krystal-Search-0.1.0-1.x86_64.rpm
```

> `plocate` is included as a recommended dependency (installed automatically by default) for `f:` file search. Without it, app search still works while file search returns no results.
## Step 2: Set Global Shortcut
Since Krystal-Search launches from anywhere, bind it to a keyboard shortcut (like `Alt + Space`):

1. Go to **Settings** -> **Keyboard Shortcuts**.
2. Scroll down and click **Custom Shortcuts** (or the `+` icon).
3. Set the configuration:
   * **Name:** `Krystal-Search`
   * **Command:** `Krystal-Search`
   * **Shortcut:** *(e.g., `Alt + Space`)*
4. Click **Add**.

---

## Compatibility

* **Supported:** `x86_64` Linux distros with `glibc 2.34+` (Ubuntu 22.04+, Debian 12+, Fedora 35+, RHEL/Rocky/Alma 9+, openSUSE Leap 15.6+/Tumbleweed) on **X11** and **Wayland (via XWayland)**.
* **Wayland Note:** When XWayland is available, Krystal-Search runs itself with `GDK_BACKEND=x11` so centering, always-on-top, and `wmctrl` work; launched apps still run natively on Wayland. Override with `GDK_BACKEND=wayland Krystal-Search` if needed (pure Wayland without XWayland doesn't support client-side centering or `wmctrl`, and fractional scaling may look slightly softer under XWayland).
* **Tech Stack:** Go, Wails, JS, `wmctrl`, and `plocate`.

---

## Building from Source

```bash
wails build -tags webkit2_41
nfpm package --config nfpm.yaml --packager deb --target .
nfpm package --config nfpm.yaml --packager rpm --target .
```

---

## 📄 License
MIT License.
