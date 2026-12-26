package service

import (
	"google.golang.org/grpc"

	tag "dragonforge/gen/api/tag"
	"dragonforge/pkg/client"
	"dragonforge/pkg/model"
)

type TagService struct {
	client *client.TagClient
	tokens *TokenService
}

func NewTagService(conn *grpc.ClientConn, tokens *TokenService) *TagService {
	return &TagService{client: client.NewTagClient(conn), tokens: tokens}
}

func (s *TagService) Create(name string) (model.Tag, error) {
	token, err := s.tokens.accessToken()
	if err != nil {
		return model.Tag{}, err
	}

	ctx, cancel := rpcContext()
	defer cancel()

	res, err := s.client.Create(ctx, token, name)
	if err != nil {
		return model.Tag{}, toErrDTO(err)
	}
	return tagToModel(res), nil
}

func (s *TagService) GetList(search *string) (ListResult[model.Tag], error) {
	ctx, cancel := rpcContext()
	defer cancel()

	req := &tag.GetListRequest{}
	if search != nil && *search != "" {
		req.Search = search
	}

	res, err := s.client.GetList(ctx, req)
	if err != nil {
		return ListResult[model.Tag]{Data: []model.Tag{}, Total: 0}, toErrDTO(err)
	}
	return mapList(res.GetData(), 0, tagToModel), nil
}

func (s *TagService) Delete(id int32) error {
	token, err := s.tokens.accessToken()
	if err != nil {
		return err
	}

	ctx, cancel := rpcContext()
	defer cancel()
	return toErrDTO(s.client.Delete(ctx, token, id))
}
