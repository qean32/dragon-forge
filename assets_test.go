//go:build production

package main

import (
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/wailsapp/wails/v3/pkg/application"
)

func TestProductionAssets(t *testing.T) {
	recorder := httptest.NewRecorder()
	application.AssetFileServerFS(assets).ServeHTTP(recorder, httptest.NewRequest("GET", "/", nil))
	if recorder.Code != 200 || !strings.Contains(recorder.Body.String(), `id="root"`) {
		t.Fatalf("embedded frontend unavailable: HTTP %d", recorder.Code)
	}
}
