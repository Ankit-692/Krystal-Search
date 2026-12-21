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
<img width="1920" height="1080" alt="core" src="https://github.com/user-attachments/assets/dca3380a-3edd-4e0e-b9fe-73c2881be9dc" />
<img width="1920" height="1080" alt="launcher" src="https://github.com/user-attachments/assets/9b1fcba0-7e46-427f-89af-ecf6b61d3bbe" />


pkill -x Krystal-Search
### 2. File Search Mode (`f:`)
<img width="1920" height="1080" alt="Screenshot from 2026-12-22 00-36-04" src="https://github.com/user-attachments/assets/9ff8f505-bd93-4e42-98e6-9e225a2e9a77" />



### 3. Quick Terminal Commands (`t:`)
<img width="1920" height="1080" alt="Screenshot from 2026-12-22 00-36-33" src="https://github.com/user-attachments/assets/8206904a-d26d-4697-91b9-204d59e0a305" />
<img width="1920" height="1080" alt="Screenshot from 2026-12-22 00-36-49" src="https://github.com/user-attachments/assets/582788b9-47fb-4c65-9c67-39ac16bf4570" />




---

## Installation

Download the latest package for your distro (`x86_64`) from the **[Releases](https://github.com/Ankit-692/Krystal-Search/releases)** page.

### Step 1: Install the Package

**Ubuntu / Debian-based (`.deb`):**
```bash
sudo apt update
sudo apt install ./Krystal-Search_0.2.0_amd64.deb
```

**Fedora / RHEL / Rocky / Alma (`.rpm`):**
```bash
sudo dnf install ./Krystal-Search-0.2.0-1.x86_64.rpm
```
*(On RHEL / Rocky / Alma, enable EPEL if `wmctrl` isn't available in default repos.)*

**openSUSE (`.rpm`):**
```bash
sudo zypper install ./Krystal-Search-0.2.0-1.x86_64.rpm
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
