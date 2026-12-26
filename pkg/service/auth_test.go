package service

import (
	"errors"
	"testing"

	"dfforge/gen/api/auth"
)

type testTokenStorage struct {
	TokenStorage
	writes  int
	deleted bool
}

func (s *testTokenStorage) Save(access, refresh string) error {
	if access != "access" || refresh != "refresh" {
		return errors.New("unexpected token pair")
	}
	s.writes++
	return nil
}
func (s *testTokenStorage) Load() (string, string, error) { return "", "", errors.New("unavailable") }
func (s *testTokenStorage) Delete() error                 { s.deleted = true; return nil }

func TestAuthPersistence(t *testing.T) {
	storage := &testTokenStorage{}
	svc := AuthService{tokens: NewTokenServiceWithStorage(storage)}
	if _, err := svc.persistResult(nil); err == nil {
		t.Fatal("empty response accepted")
	}
	_, err := svc.persistResult(&auth.AuthResponse{AccessToken: "access", RefreshToken: "refresh"})
	if err != nil || storage.writes != 1 {
		t.Fatalf("writes=%d err=%v", storage.writes, err)
	}
	if err := svc.Logout(); err == nil || !storage.deleted {
		t.Fatalf("logout must clear local state even if loading fails: %v", err)
	}
}
