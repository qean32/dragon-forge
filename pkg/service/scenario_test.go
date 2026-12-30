package service

import (
	"testing"

	pb "dragonforge/gen/api/scenario"
)

func TestScenarioModel(t *testing.T) {
	item := scenarioModel(&pb.Scenario{Id: 2, Revision: 3, Details: &pb.Details{Title: "Title"}, ChapterCount: 2,
		Chapters: []*pb.Chapter{
			{Id: 5, Position: 1, Title: "First", Cards: []*pb.CardLink{{Id: 6, Name: "NPC", Subtitle: "Guard"}}},
			{Id: 4, Position: 2, Title: "Second"},
		}})
	if item.Revision != 3 || item.Id != 2 || item.Details.Title != "Title" || len(item.Chapters) != 2 {
		t.Fatal(item)
	}
	if len(item.Chapters[0].Cards) != 1 || item.Chapters[0].Cards[0].Subtitle != "Guard" || item.Chapters[1].Cards == nil {
		t.Fatal(item.Chapters)
	}
	ref := chapterRef(item.ScenarioVersion, item.Chapters[0].Id)
	if ref.Version.Id != 2 || ref.Version.Revision != 3 || ref.ChapterId != 5 {
		t.Fatal(ref)
	}
}
