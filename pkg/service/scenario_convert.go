package service

import (
	pb "dragonforge/gen/api/scenario"
	"dragonforge/pkg/model"
)

func scenarioVersion(v model.ScenarioVersion) *pb.Version {
	return &pb.Version{Id: v.Id, Revision: v.Revision}
}
func chapterRef(v model.ScenarioVersion, id int32) *pb.ChapterRef {
	return &pb.ChapterRef{Version: scenarioVersion(v), ChapterId: id}
}
func scenarioDetails(d model.ScenarioDetails) *pb.Details {
	return &pb.Details{Title: d.Title, Description: d.Description}
}
func chapterModel(c *pb.Chapter) model.Chapter {
	out := model.Chapter{Id: c.Id, Title: c.Title, Position: c.Position, Cards: make([]model.CardLink, 0, len(c.Cards))}
	for _, link := range c.Cards {
		out.Cards = append(out.Cards, model.CardLink{Id: link.Id, Name: link.Name, Subtitle: link.Subtitle, Label: link.Label})
	}
	return out
}
func scenarioModel(s *pb.Scenario) model.Scenario {
	d := s.GetDetails()
	out := model.Scenario{
		ScenarioVersion: model.ScenarioVersion{Id: s.Id, Revision: s.Revision},
		Details:         model.ScenarioDetails{Title: d.GetTitle(), Description: d.GetDescription()},
		ChapterCount:    s.ChapterCount, Chapters: make([]model.Chapter, 0, len(s.Chapters)),
	}
	for _, c := range s.Chapters {
		out.Chapters = append(out.Chapters, chapterModel(c))
	}
	return out
}
