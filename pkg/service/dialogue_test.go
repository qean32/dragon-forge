package service

import (
	"reflect"
	"testing"

	"dragonforge/pkg/model"
)

func TestDialoguePointRoundTrip(t *testing.T) {
	for _, node := range []model.DialogueNode{
		{Id: 1, Kind: 1, Speaker: 2, Text: "Hello", X: -15.25, Y: 22, Choices: []model.DialogueEdge{{Id: 3, SourceId: 1, TargetId: 2, Label: "Goodbye"}}},
		{Id: 2, Kind: 2, Speaker: 1, Text: "Bye", Outcome: "left", Choices: []model.DialogueEdge{}},
	} {
		if got := nodeModel(nodeProto(node)); !reflect.DeepEqual(got, node) {
			t.Errorf("round trip: %#v", got)
		}
	}
}
