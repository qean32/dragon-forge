package service

import (
	"context"
	"time"
)

func rpcContext() (context.Context, context.CancelFunc) {
	return context.WithTimeout(context.Background(), 10*time.Second)
}

type ListResult[T any] struct {
	Data  []T   `json:"data"`
	Total int32 `json:"total"`
}

func mapList[From, To any](rows []From, total int32, convert func(From) To) ListResult[To] {
	data := make([]To, len(rows))
	for i, row := range rows {
		data[i] = convert(row)
	}
	return ListResult[To]{Data: data, Total: total}
}
