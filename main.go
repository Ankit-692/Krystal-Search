package main

import (
	"embed"
	"os"
	"runtime"
	"strings"

	"changeme/internal/services"

	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
	"github.com/wailsapp/wails/v2/pkg/options/linux"
)

//go:embed all:frontend/dist
var assets embed.FS

func main() {
	// Wayland forbids client-side window positioning (making WindowCenter a no-op
	// and leaving frameless windows at the top-left on compositors like Mutter),
	// and prevents AlwaysOnTop and wmctrl from working. Use XWayland when available.
	if runtime.GOOS == "linux" &&
		(strings.EqualFold(os.Getenv("XDG_SESSION_TYPE"), "wayland") || os.Getenv("WAYLAND_DISPLAY") != "") &&
		os.Getenv("GDK_BACKEND") == "" &&
		os.Getenv("DISPLAY") != "" {
		if err := os.Setenv("GDK_BACKEND", "x11"); err == nil {
			services.StripGDKBackendForChildren = true
		}
	}

	// Create an instance of the app structure
	app := NewApp(assets)

	// Create application with options
	err := wails.Run(&options.App{
		Title:  "Krystal-Search",
		Width:  800,
		Height: 500,
		AssetServer: &assetserver.Options{
			Assets: assets,
		},
		Frameless:        true,
		AlwaysOnTop:      true,
		BackgroundColour: &options.RGBA{R: 0, G: 0, B: 0, A: 0},
		SingleInstanceLock: &options.SingleInstanceLock{
			UniqueId:               "krystal-search-unique-id",
			OnSecondInstanceLaunch: app.OnSecondInstance,
		},
		Linux: &linux.Options{
			WindowIsTranslucent: true,
		},
		OnStartup:  app.startup,
		OnShutdown: app.shutdown,
		Bind: []interface{}{
			app,
		},
	})
	if err != nil {
		println("Error:", err.Error())
	}
}
