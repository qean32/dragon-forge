package service

import (
	"google.golang.org/grpc"

	user "dragonforge/gen/api/user"
	"dragonforge/pkg/client"
	"dragonforge/pkg/model"
)

type UserService struct {
	client *client.UserClient
	tokens *TokenService
}

func NewUserService(conn *grpc.ClientConn, tokens *TokenService) *UserService {
	return &UserService{client: client.NewUserClient(conn), tokens: tokens}
}

func (s *UserService) Update(name, bio *string) (model.User, error) {
	token, err := s.tokens.accessToken()
	if err != nil {
		return model.User{}, err
	}

	ctx, cancel := rpcContext()
	defer cancel()

	res, err := s.client.Update(ctx, token, &user.UpdateRequest{
		Name: name,
		Bio:  bio,
	})
	if err != nil {
		return model.User{}, toErrDTO(err)
	}
	return publicUserToModel(res), nil
}

func (s *UserService) Get(id int32) (model.User, error) {
	ctx, cancel := rpcContext()
	defer cancel()

	res, err := s.client.Get(ctx, id)
	if err != nil {
		return model.User{}, toErrDTO(err)
	}
	return publicUserToModel(res), nil
}

func (s *UserService) GetList(skip, take int32, search *string) (ListResult[model.User], error) {
	ctx, cancel := rpcContext()
	defer cancel()

	req := &user.GetListRequest{Skip: skip, Take: take}
	if search != nil && *search != "" {
		req.Search = search
	}

	res, err := s.client.GetList(ctx, req)
	if err != nil {
		return ListResult[model.User]{Data: []model.User{}, Total: 0}, toErrDTO(err)
	}
	return mapList(res.GetData(), res.GetTotal(), publicUserToModel), nil
}
