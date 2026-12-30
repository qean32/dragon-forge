package service

import (
	pb "dragonforge/gen/api/dialogue"
	"dragonforge/pkg/model"
)

func version(v model.DialogueVersion) *pb.Version { return &pb.Version{Id: v.Id, Revision: v.Revision} }
func dialogueDetails(d model.DialogueDetails) *pb.Details {
	return &pb.Details{Title: d.Title, Description: d.Description, Context: d.Context}
}
func edgeProto(e model.DialogueEdge) *pb.Edge {
	return &pb.Edge{Id: e.Id, SourceId: e.SourceId, TargetId: e.TargetId, Label: e.Label}
}
func edgeModel(e *pb.Edge) model.DialogueEdge {
	return model.DialogueEdge{Id: e.Id, SourceId: e.SourceId, TargetId: e.TargetId, Label: e.Label}
}

func nodeProto(n model.DialogueNode) *pb.Node {
	out := &pb.Node{Id: n.Id, Kind: pb.NodeKind(n.Kind), Speaker: pb.Speaker(n.Speaker), Text: n.Text, Outcome: n.Outcome, X: n.X, Y: n.Y}
	for _, edge := range n.Choices {
		out.Choices = append(out.Choices, edgeProto(edge))
	}
	return out
}

func nodeModel(n *pb.Node) model.DialogueNode {
	out := model.DialogueNode{Id: n.Id, Kind: int32(n.Kind), Speaker: int32(n.Speaker), Text: n.Text, Outcome: n.Outcome, X: n.X, Y: n.Y, Choices: make([]model.DialogueEdge, 0, len(n.Choices))}
	for _, edge := range n.Choices {
		out.Choices = append(out.Choices, edgeModel(edge))
	}
	return out
}

func dialogueModel(d *pb.Dialogue) model.Dialogue {
	info := d.GetDetails()
	out := model.Dialogue{
		DialogueVersion: model.DialogueVersion{Id: d.Id, Revision: d.Revision},
		Details:         model.DialogueDetails{Title: info.GetTitle(), Description: info.GetDescription(), Context: info.GetContext()},
		StartId:         d.StartId, Nodes: make([]model.DialogueNode, 0, len(d.Nodes))}
	for _, n := range d.Nodes {
		out.Nodes = append(out.Nodes, nodeModel(n))
	}
	return out
}
