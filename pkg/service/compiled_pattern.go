package service

import (
	"google.golang.org/grpc"

	complited "dragonforge/gen/api/complited"
	"dragonforge/pkg/client"
	"dragonforge/pkg/model"
)

type ComplitedService struct {
	client *client.ComplitedClient
	tokens *TokenService
}

func NewComplitedService(conn *grpc.ClientConn, tokens *TokenService) *ComplitedService {
	return &ComplitedService{client: client.NewComplitedClient(conn), tokens: tokens}
}

func (s *ComplitedService) Create(in ComplitedCreateInput) (model.ComplitedAttributePattern, error) {
	token, err := s.tokens.accessToken()
	if err != nil {
		return model.ComplitedAttributePattern{}, err
	}

	ctx, cancel := rpcContext()
	defer cancel()

	res, err := s.client.Create(ctx, token, &complited.CreateRequest{
		AttributePatternId: in.AttributePatternId,
		Attributes:         in.Attributes,
	})
	if err != nil {
		return model.ComplitedAttributePattern{}, toErrDTO(err)
	}
	return complitedToModel(res), nil
}

func (s *ComplitedService) Get(id int32) (model.ComplitedAttributePattern, error) {
	ctx, cancel := rpcContext()
	defer cancel()

	res, err := s.client.Get(ctx, id)
	if err != nil {
		return model.ComplitedAttributePattern{}, toErrDTO(err)
	}
	return complitedToModel(res), nil
}

func (s *ComplitedService) GetList(skip, take int32, AttributePatternId *int32, search *string) (ListResult[model.ComplitedAttributePattern], error) {
	token, err := s.tokens.accessToken()
	if err != nil {
		return ListResult[model.ComplitedAttributePattern]{}, err
	}

	ctx, cancel := rpcContext()
	defer cancel()

	res, err := s.client.GetList(ctx, token, &complited.GetListRequest{
		Skip:               skip,
		Take:               take,
		AttributePatternId: AttributePatternId,
		Search:             search,
	})
	if err != nil {
		return ListResult[model.ComplitedAttributePattern]{Data: []model.ComplitedAttributePattern{}, Total: res.GetTotal()}, toErrDTO(err)
	}
	return mapList(res.GetData(), res.GetTotal(), complitedToModel), nil
}

func (s *ComplitedService) Update(in ComplitedUpdateInput) (model.ComplitedAttributePattern, error) {
	token, err := s.tokens.accessToken()
	if err != nil {
		return model.ComplitedAttributePattern{}, err
	}

	ctx, cancel := rpcContext()
	defer cancel()

	pb := &complited.UpdateRequest{
		Id:                 in.Id,
		AttributePatternId: in.AttributePatternId,
	}
	if in.Attributes != nil {
		pb.Attributes = in.Attributes
	}

	res, err := s.client.Update(ctx, token, pb)
	if err != nil {
		return model.ComplitedAttributePattern{}, toErrDTO(err)
	}
	return complitedToModel(res), nil
}

func (s *ComplitedService) Delete(id int32) error {
	token, err := s.tokens.accessToken()
	if err != nil {
		return err
	}

	ctx, cancel := rpcContext()
	defer cancel()
	return toErrDTO(s.client.Delete(ctx, token, id))
}

type ComplitedCreateInput struct {
	AttributePatternId int32  `json:"AttributePatternId"`
	Attributes         string `json:"attributes"`
}

type ComplitedUpdateInput struct {
	Id                 int32   `json:"id"`
	AttributePatternId *int32  `json:"AttributePatternId"`
	Attributes         *string `json:"attributes"`
}
