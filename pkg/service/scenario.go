package service

import (
	"google.golang.org/grpc"

	pb "dragonforge/gen/api/scenario"
	"dragonforge/pkg/model"
)

type ScenarioService struct {
	client pb.ScenarioServiceClient
	tokens *TokenService
}

func NewScenarioService(conn *grpc.ClientConn, tokens *TokenService) *ScenarioService {
	return &ScenarioService{client: pb.NewScenarioServiceClient(conn), tokens: tokens}
}

func (s *ScenarioService) Create(data model.ScenarioDetails) (model.Scenario, error) {
	res, err := authenticatedCall(s.tokens, s.client.Create, scenarioDetails(data))
	if err != nil {
		return model.Scenario{}, err
	}
	return scenarioModel(res), nil
}

func (s *ScenarioService) Get(id int32) (model.Scenario, error) {
	res, err := authenticatedCall(s.tokens, s.client.Get, &pb.GetRequest{Id: id})
	if err != nil {
		return model.Scenario{}, err
	}
	return scenarioModel(res), nil
}

func (s *ScenarioService) GetList(skip, take int32, search string) (ListResult[model.Scenario], error) {
	res, err := authenticatedCall(s.tokens, s.client.GetList, &pb.GetListRequest{Skip: skip, Take: take, Search: search})
	if err != nil {
		return ListResult[model.Scenario]{}, err
	}
	return mapList(res.GetData(), res.GetTotal(), scenarioModel), nil
}

func (s *ScenarioService) Update(v model.ScenarioVersion, data model.ScenarioDetails) (model.Scenario, error) {
	res, err := authenticatedCall(s.tokens, s.client.Update, &pb.UpdateRequest{Version: scenarioVersion(v), Details: scenarioDetails(data)})
	if err != nil {
		return model.Scenario{}, err
	}
	return scenarioModel(res), nil
}

func (s *ScenarioService) Delete(v model.ScenarioVersion) error {
	_, err := authenticatedCall(s.tokens, s.client.Delete, scenarioVersion(v))
	return err
}

func (s *ScenarioService) CreateChapter(v model.ScenarioVersion, title string) (model.Scenario, error) {
	res, err := authenticatedCall(s.tokens, s.client.CreateChapter, &pb.ChapterRequest{Version: scenarioVersion(v), Title: title})
	if err != nil {
		return model.Scenario{}, err
	}
	return scenarioModel(res), nil
}

func (s *ScenarioService) GetChapter(v model.ScenarioVersion, chapterId int32) (model.Chapter, error) {
	res, err := authenticatedCall(s.tokens, s.client.GetChapter, chapterRef(v, chapterId))
	if err != nil {
		return model.Chapter{}, err
	}
	return chapterModel(res), nil
}

func (s *ScenarioService) UpdateChapter(v model.ScenarioVersion, chapterId int32, title string) (model.Scenario, error) {
	res, err := authenticatedCall(s.tokens, s.client.UpdateChapter, &pb.ChapterRequest{Version: scenarioVersion(v), ChapterId: chapterId, Title: title})
	if err != nil {
		return model.Scenario{}, err
	}
	return scenarioModel(res), nil
}

func (s *ScenarioService) DeleteChapter(v model.ScenarioVersion, chapterId int32) (model.Scenario, error) {
	res, err := authenticatedCall(s.tokens, s.client.DeleteChapter, chapterRef(v, chapterId))
	if err != nil {
		return model.Scenario{}, err
	}
	return scenarioModel(res), nil
}

func (s *ScenarioService) ReorderChapters(v model.ScenarioVersion, ids []int32) (model.Scenario, error) {
	res, err := authenticatedCall(s.tokens, s.client.ReorderChapters, &pb.OrderRequest{Version: scenarioVersion(v), ChapterIds: ids})
	if err != nil {
		return model.Scenario{}, err
	}
	return scenarioModel(res), nil
}

func (s *ScenarioService) AttachCard(v model.ScenarioVersion, chapterId, cardId int32) (model.Scenario, error) {
	res, err := authenticatedCall(s.tokens, s.client.AttachCard, &pb.CardRequest{Chapter: chapterRef(v, chapterId), CardId: cardId})
	if err != nil {
		return model.Scenario{}, err
	}
	return scenarioModel(res), nil
}

func (s *ScenarioService) DetachCard(v model.ScenarioVersion, chapterId, cardId int32) (model.Scenario, error) {
	res, err := authenticatedCall(s.tokens, s.client.DetachCard, &pb.CardRequest{Chapter: chapterRef(v, chapterId), CardId: cardId})
	if err != nil {
		return model.Scenario{}, err
	}
	return scenarioModel(res), nil
}

func (s *ScenarioService) GetContent(v model.ScenarioVersion, chapterId int32) (string, error) {
	res, err := authenticatedCall(s.tokens, s.client.GetContent, chapterRef(v, chapterId))
	if err != nil {
		return "", err
	}
	return res.GetMarkdown(), nil
}

func (s *ScenarioService) SaveContent(v model.ScenarioVersion, chapterId int32, markdown string) (model.Scenario, error) {
	res, err := authenticatedCall(s.tokens, s.client.SaveContent, &pb.SaveContentRequest{Chapter: chapterRef(v, chapterId), Markdown: markdown})
	if err != nil {
		return model.Scenario{}, err
	}
	return scenarioModel(res), nil
}
