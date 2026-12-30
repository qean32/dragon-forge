package service

import (
	"google.golang.org/grpc"

	pb "dragonforge/gen/api/dialogue"
	"dragonforge/pkg/model"
)

type DialogueService struct {
	client pb.DialogueServiceClient
	tokens *TokenService
}

func NewDialogueService(conn *grpc.ClientConn, tokens *TokenService) *DialogueService {
	return &DialogueService{client: pb.NewDialogueServiceClient(conn), tokens: tokens}
}

func (s *DialogueService) Create(data model.DialogueDetails) (model.Dialogue, error) {
	res, err := authenticatedCall(s.tokens, s.client.Create, dialogueDetails(data))
	if err != nil {
		return model.Dialogue{}, err
	}
	return dialogueModel(res), nil
}

func (s *DialogueService) Get(id int32) (model.Dialogue, error) {
	res, err := authenticatedCall(s.tokens, s.client.Get, &pb.GetRequest{Id: id})
	if err != nil {
		return model.Dialogue{}, err
	}
	return dialogueModel(res), nil
}

func (s *DialogueService) GetList(skip, take int32, search string) (ListResult[model.Dialogue], error) {
	res, err := authenticatedCall(s.tokens, s.client.GetList, &pb.GetListRequest{Skip: skip, Take: take, Search: search})
	if err != nil {
		return ListResult[model.Dialogue]{}, err
	}
	return mapList(res.GetData(), res.GetTotal(), dialogueModel), nil
}

func (s *DialogueService) Update(v model.DialogueVersion, data model.DialogueDetails) (model.Dialogue, error) {
	res, err := authenticatedCall(s.tokens, s.client.Update, &pb.UpdateRequest{Version: version(v), Details: dialogueDetails(data)})
	if err != nil {
		return model.Dialogue{}, err
	}
	return dialogueModel(res), nil
}

func (s *DialogueService) Delete(v model.DialogueVersion) error {
	_, err := authenticatedCall(s.tokens, s.client.Delete, version(v))
	return err
}

func (s *DialogueService) CreateNode(v model.DialogueVersion, n model.DialogueNode, parentId int32, label string, start bool) (model.Dialogue, error) {
	res, err := authenticatedCall(s.tokens, s.client.CreateNode, &pb.CreateNodeRequest{Version: version(v), Node: nodeProto(n), ParentId: parentId, Label: label, Start: start})
	if err != nil {
		return model.Dialogue{}, err
	}
	return dialogueModel(res), nil
}

func (s *DialogueService) GetNode(dialogueId, id int32) (model.DialogueNode, error) {
	res, err := authenticatedCall(s.tokens, s.client.GetNode, &pb.Item{DialogueId: dialogueId, Id: id})
	if err != nil {
		return model.DialogueNode{}, err
	}
	return nodeModel(res), nil
}

func (s *DialogueService) UpdateNode(v model.DialogueVersion, n model.DialogueNode, start bool) (model.Dialogue, error) {
	res, err := authenticatedCall(s.tokens, s.client.UpdateNode, &pb.UpdateNodeRequest{Version: version(v), Node: nodeProto(n), Start: start})
	if err != nil {
		return model.Dialogue{}, err
	}
	return dialogueModel(res), nil
}

func (s *DialogueService) MoveNode(v model.DialogueVersion, id int32, x, y float64) (model.Dialogue, error) {
	res, err := authenticatedCall(s.tokens, s.client.MoveNode, &pb.MoveNodeRequest{Version: version(v), Id: id, X: x, Y: y})
	if err != nil {
		return model.Dialogue{}, err
	}
	return dialogueModel(res), nil
}

func (s *DialogueService) DeleteNode(v model.DialogueVersion, id int32) (model.Dialogue, error) {
	res, err := authenticatedCall(s.tokens, s.client.DeleteNode, &pb.DeleteItemRequest{Version: version(v), Id: id})
	if err != nil {
		return model.Dialogue{}, err
	}
	return dialogueModel(res), nil
}

func (s *DialogueService) CreateEdge(v model.DialogueVersion, e model.DialogueEdge) (model.Dialogue, error) {
	res, err := authenticatedCall(s.tokens, s.client.CreateEdge, &pb.EdgeRequest{Version: version(v), Edge: edgeProto(e)})
	if err != nil {
		return model.Dialogue{}, err
	}
	return dialogueModel(res), nil
}

func (s *DialogueService) GetEdge(dialogueId, id int32) (model.DialogueEdge, error) {
	res, err := authenticatedCall(s.tokens, s.client.GetEdge, &pb.Item{DialogueId: dialogueId, Id: id})
	if err != nil {
		return model.DialogueEdge{}, err
	}
	return edgeModel(res), nil
}

func (s *DialogueService) UpdateEdge(v model.DialogueVersion, e model.DialogueEdge) (model.Dialogue, error) {
	res, err := authenticatedCall(s.tokens, s.client.UpdateEdge, &pb.EdgeRequest{Version: version(v), Edge: edgeProto(e)})
	if err != nil {
		return model.Dialogue{}, err
	}
	return dialogueModel(res), nil
}

func (s *DialogueService) DeleteEdge(v model.DialogueVersion, id int32) (model.Dialogue, error) {
	res, err := authenticatedCall(s.tokens, s.client.DeleteEdge, &pb.DeleteItemRequest{Version: version(v), Id: id})
	if err != nil {
		return model.Dialogue{}, err
	}
	return dialogueModel(res), nil
}
