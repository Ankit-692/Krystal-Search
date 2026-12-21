// Package services
package services

import (
	"os"
	"os/exec"
	"strings"

	"changeme/internal/models"
)

// StripGDKBackendForChildren prevents launched apps and commands from inheriting
// a GDK_BACKEND override set by main for XWayland window positioning.
var StripGDKBackendForChildren bool

func childEnv() []string {
	if !StripGDKBackendForChildren {
		return nil
	}
	env := os.Environ()
	filtered := make([]string, 0, len(env))
	for _, entry := range env {
		if !strings.HasPrefix(entry, "GDK_BACKEND=") {
			filtered = append(filtered, entry)
		}
	}
	return filtered
}

func Launch(item models.SearchResult) {
	go func() {
		var cmd *exec.Cmd
		if strings.HasSuffix(item.Path, ".desktop") {
			cmd = exec.Command("gtk-launch", item.Path)
		} else {
			cmd = exec.Command("xdg-open", item.Path)
		}
		cmd.Env = childEnv()

		_ = cmd.Start()
	}()
}

func RunCommand(command string, password string) string {
	var cmd *exec.Cmd
	if password != "" {
		rest := command
		if trimmed, ok := strings.CutPrefix(strings.TrimSpace(command), "sudo"); ok {
			rest = strings.TrimSpace(trimmed)
		}
		if rest == "" {
			return "Error: missing command after sudo"
		}
		cmd = exec.Command("sudo", "-S", "-p", "", "sh", "-c", rest)
		cmd.Stdin = strings.NewReader(password + "\n")
	} else {
		cmd = exec.Command("sh", "-c", command)
	}
	cmd.Env = childEnv()
	out, err := cmd.CombinedOutput()
	if err != nil {
		return string(out) + "\nError: " + err.Error()
	}
	return string(out)
}
