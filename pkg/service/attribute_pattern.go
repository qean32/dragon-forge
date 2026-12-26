package service

import (
	"google.golang.org/grpc"

	attribute "dragonforge/gen/api/attribute"
	"dragonforge/pkg/client"
	"dragonforge/pkg/model"
)

type AttributePatternService struct {
	client *client.AttributeClient
	tokens *TokenService
}

func NewAttributePatternService(conn *grpc.ClientConn, tokens *TokenService) *AttributePatternService {
	return &AttributePatternService{client: client.NewAttributeClient(conn), tokens: tokens}
}

func (s *AttributePatternService) Create(name string, attributeIds []int32) (model.AttributePattern, error) {
	token, err := s.tokens.accessToken()
	if err != nil {
		return model.AttributePattern{}, err
	}

	ctx, cancel := rpcContext()
	defer cancel()

	res, err := s.client.CreatePattern(ctx, token, &attribute.CreatePatternRequest{
		Name:         name,
		AttributeIds: attributeIds,
	})
	if err != nil {
		return model.AttributePattern{}, toErrDTO(err)
	}
	return attributePatternToModel(res), nil
}

func (s *AttributePatternService) Get(id int32) (model.AttributePattern, error) {
	ctx, cancel := rpcContext()
	defer cancel()

	res, err := s.client.GetPattern(ctx, id)
	if err != nil {
		return model.AttributePattern{}, toErrDTO(err)
	}
	return attributePatternToModel(res), nil
}

func (s *AttributePatternService) GetList(skip, take int32, search *string) (ListResult[model.AttributePattern], error) {
	ctx, cancel := rpcContext()
	defer cancel()

	req := &attribute.GetPatternListRequest{Skip: skip, Take: take}
	if search != nil && *search != "" {
		req.Search = search
	}

	res, err := s.client.GetPatternList(ctx, req)
	if err != nil {
		return ListResult[model.AttributePattern]{Data: []model.AttributePattern{}, Total: 0}, toErrDTO(err)
	}
	return mapList(res.GetData(), res.GetTotal(), attributePatternToModel), nil
}

func (s *AttributePatternService) Update(id int32, name *string, attributeIds []int32) (model.AttributePattern, error) {
	token, err := s.tokens.accessToken()
	if err != nil {
		return model.AttributePattern{}, err
	}

	ctx, cancel := rpcContext()
	defer cancel()

	pb := &attribute.UpdatePatternRequest{Id: id}
	if name != nil {
		pb.Name = name
	}
	if attributeIds != nil {
		pb.AttributeIds = attributeIds
	}

	res, err := s.client.UpdatePattern(ctx, token, pb)
	if err != nil {
		return model.AttributePattern{}, toErrDTO(err)
	}
	return attributePatternToModel(res), nil
}

func (s *AttributePatternService) Delete(id int32) error {
	token, err := s.tokens.accessToken()
	if err != nil {
		return err
	}

	ctx, cancel := rpcContext()
	defer cancel()
	return toErrDTO(s.client.DeletePattern(ctx, token, id))
}
