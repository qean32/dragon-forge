package service

import (
	"errors"

	"google.golang.org/grpc"

	"dragonforge/gen/api/auth"
	"dragonforge/pkg/client"
	"dragonforge/pkg/model"
)

type AuthService struct {
	client *client.AuthClient
	tokens *TokenService
}

type AuthResult struct {
	AccessToken  string     `json:"accessToken"`
	RefreshToken string     `json:"refreshToken"`
	User         model.User `json:"user"`
}

func NewAuthService(conn *grpc.ClientConn, tokens *TokenService) *AuthService {
	return &AuthService{client: client.NewAuthClient(conn), tokens: tokens}
}

func (s *AuthService) Registration(name, email, password string) (AuthResult, error) {
	ctx, cancel := rpcContext()
	defer cancel()

	res, err := s.client.Registration(ctx, name, email, password)
	if err != nil {
		return AuthResult{}, toErrDTO(err)
	}
	return s.persistResult(res)
}

func (s *AuthService) Auth(email, password string) (AuthResult, error) {
	ctx, cancel := rpcContext()
	defer cancel()

	res, err := s.client.Auth(ctx, email, password)
	if err != nil {
		return AuthResult{}, toErrDTO(err)
	}
	return s.persistResult(res)
}

func (s *AuthService) Refresh() (AuthResult, error) {
	refresh, err := s.tokens.LoadRefresh()
	if err != nil {
		return AuthResult{}, toErrDTO(err)
	}

	ctx, cancel := rpcContext()
	defer cancel()

	res, err := s.client.Refresh(ctx, refresh)
	if err != nil {
		_ = s.tokens.Delete()
		return AuthResult{}, toErrDTO(err)
	}
	return s.persistResult(res)
}

func (s *AuthService) Logout() error {
	access, refresh, loadErr := s.tokens.Load()

	ctx, cancel := rpcContext()
	defer cancel()

	var logoutErr error
	if loadErr == nil {
		logoutErr = s.client.Logout(ctx, access, refresh)
	}
	if delErr := s.tokens.Delete(); delErr != nil {
		return toErrDTO(errors.Join(loadErr, logoutErr, delErr))
	}
	if loadErr != nil {
		return toErrDTO(loadErr)
	}
	return toErrDTO(logoutErr)
}

func (s *AuthService) ResetPassword(email string) error {
	ctx, cancel := rpcContext()
	defer cancel()
	return toErrDTO(s.client.ResetPassword(ctx, email))
}

func (s *AuthService) ChangePassword(newPassword string) error {
	ctx, cancel := rpcContext()
	defer cancel()
	return toErrDTO(s.client.ChangePassword(ctx, newPassword))
}

func (s *AuthService) persistResult(res *auth.AuthResponse) (AuthResult, error) {
	if res == nil {
		return AuthResult{}, toErrDTO(errors.New("empty auth response"))
	}
	if err := s.tokens.Save(res.GetAccessToken(), res.GetRefreshToken()); err != nil {
		return AuthResult{}, toErrDTO(err)
	}
	return AuthResult{
		AccessToken:  res.GetAccessToken(),
		RefreshToken: res.GetRefreshToken(),
		User:         userToModel(res.GetUser()),
	}, nil
}
