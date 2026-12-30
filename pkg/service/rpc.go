package service

import (
	"context"
	"time"

	"google.golang.org/grpc"
	"google.golang.org/protobuf/proto"

	"dragonforge/pkg/client"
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

func authenticatedCall[Request, Response proto.Message](tokens *TokenService, method func(context.Context, Request, ...grpc.CallOption) (Response, error), req Request) (Response, error) {
	token, err := tokens.accessToken()
	if err != nil {
		var zero Response
		return zero, err
	}
	ctx, cancel := rpcContext()
	defer cancel()
	res, err := method(client.WithAuth(ctx, token), req)
	return res, toErrDTO(err)
}
