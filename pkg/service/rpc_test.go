package service

import (
	"encoding/json"
	"testing"

	"dfforge/gen/api/complited"
)

func TestMapCompiledPatternList(t *testing.T) {
	empty := mapList(nil, 0, complitedToModel)
	raw, err := json.Marshal(empty)
	if err != nil || string(raw) != `{"data":[],"total":0}` {
		t.Fatalf("%s %v", raw, err)
	}
	pattern := &complited.ComplitedAttributePattern{Id: 7, AttributePatternId: 5, Attributes: `{"damage":12}`}
	page := mapList([]*complited.ComplitedAttributePattern{pattern}, 23, complitedToModel)
	if page.Total != 23 || len(page.Data) != 1 || page.Data[0].Id != 7 || page.Data[0].Attributes != pattern.Attributes {
		t.Fatalf("unexpected result: %+v", page)
	}
}
