package model

type ScenarioDetails struct {
	Title       string `json:"title"`
	Description string `json:"description"`
}
type ScenarioVersion struct {
	Id       int32 `json:"id"`
	Revision int32 `json:"revision"`
}
type Scenario struct {
	ScenarioVersion
	Details      ScenarioDetails `json:"details"`
	ChapterCount int32           `json:"chapterCount"`
	Chapters     []Chapter       `json:"chapters"`
}
type Chapter struct {
	Id       int32      `json:"id"`
	Position int32      `json:"position"`
	Title    string     `json:"title"`
	Cards    []CardLink `json:"cards"`
}
type CardLink struct {
	Id       int32  `json:"id"`
	Name     string `json:"name"`
	Subtitle string `json:"subtitle"`
	Label    string `json:"label"`
}
