package model

type DialogueDetails struct {
	Title       string `json:"title"`
	Description string `json:"description"`
	Context     string `json:"context"`
}

type DialogueVersion struct {
	Id       int32 `json:"id"`
	Revision int32 `json:"revision"`
}

type Dialogue struct {
	DialogueVersion
	Details DialogueDetails `json:"details"`
	StartId int32           `json:"startId"`
	Nodes   []DialogueNode  `json:"nodes"`
}

type DialogueNode struct {
	Id      int32          `json:"id"`
	Speaker int32          `json:"speaker"`
	Kind    int32          `json:"kind"`
	Text    string         `json:"text"`
	Outcome string         `json:"outcome"`
	X       float64        `json:"x"`
	Y       float64        `json:"y"`
	Choices []DialogueEdge `json:"choices"`
}

type DialogueEdge struct {
	Id       int32  `json:"id"`
	SourceId int32  `json:"sourceId"`
	TargetId int32  `json:"targetId"`
	Label    string `json:"label"`
}
