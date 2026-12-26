package service

import (
	"google.golang.org/grpc"

	attribute "dragonforge/gen/api/attribute"
	"dragonforge/pkg/client"
	"dragonforge/pkg/model"
)

type AttributeService struct {
	client *client.AttributeClient
	tokens *TokenService
}

func NewAttributeService(conn *grpc.ClientConn, tokens *TokenService) *AttributeService {
	return &AttributeService{client: client.NewAttributeClient(conn), tokens: tokens}
}

func (s *AttributeService) Create(name, formulaName, description, formula string) (model.Attribute, error) {
	token, err := s.tokens.accessToken()
	if err != nil {
		return model.Attribute{}, err
	}

	ctx, cancel := rpcContext()
	defer cancel()

	res, err := s.client.Create(ctx, token, &attribute.CreateRequest{
		Name:        name,
		FormulaName: formulaName,
		Description: description,
		Formula:     formula,
	})
	if err != nil {
		return model.Attribute{}, toErrDTO(err)
	}
	return attributeToModel(res), nil
}

func (s *AttributeService) Get(id int32) (model.Attribute, error) {
	ctx, cancel := rpcContext()
	defer cancel()

	res, err := s.client.Get(ctx, id)
	if err != nil {
		return model.Attribute{}, toErrDTO(err)
	}
	return attributeToModel(res), nil
}

func (s *AttributeService) GetList(skip, take int32, search *string) (ListResult[model.Attribute], error) {
	ctx, cancel := rpcContext()
	defer cancel()

	req := &attribute.GetListRequest{Skip: skip, Take: take}
	if search != nil && *search != "" {
		req.Search = search
	}

	res, err := s.client.GetList(ctx, req)
	if err != nil {
		return ListResult[model.Attribute]{Data: []model.Attribute{}, Total: 0}, toErrDTO(err)
	}
	return mapList(res.GetData(), res.GetTotal(), attributeToModel), nil
}

func (s *AttributeService) Update(id int32, name, formulaName, description, formula *string) (model.Attribute, error) {
	token, err := s.tokens.accessToken()
	if err != nil {
		return model.Attribute{}, err
	}

	ctx, cancel := rpcContext()
	defer cancel()

	pb := &attribute.UpdateRequest{Id: id}
	if name != nil {
		pb.Name = name
	}
	if formulaName != nil {
		pb.FormulaName = formulaName
	}
	if description != nil {
		pb.Description = description
	}
	if formula != nil {
		pb.Formula = formula
	}

	res, err := s.client.Update(ctx, token, pb)
	if err != nil {
		return model.Attribute{}, toErrDTO(err)
	}
	return attributeToModel(res), nil
}

func (s *AttributeService) Delete(id int32) error {
	token, err := s.tokens.accessToken()
	if err != nil {
		return err
	}

	ctx, cancel := rpcContext()
	defer cancel()
	return toErrDTO(s.client.Delete(ctx, token, id))
}
