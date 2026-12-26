package service

import (
	"google.golang.org/grpc"

	comment "dragonforge/gen/api/comment"
	"dragonforge/pkg/client"
	"dragonforge/pkg/model"
)

type CommentService struct {
	client *client.CommentClient
	tokens *TokenService
}

func NewCommentService(conn *grpc.ClientConn, tokens *TokenService) *CommentService {
	return &CommentService{client: client.NewCommentClient(conn), tokens: tokens}
}

type CreateCommentInput struct {
	CardId  int32             `json:"cardId"`
	Message string            `json:"message"`
	Files   []FileUploadInput `json:"files"`
}

func (s *CommentService) Create(in CreateCommentInput) (model.Comment, error) {
	token, err := s.tokens.accessToken()
	if err != nil {
		return model.Comment{}, err
	}

	ctx, cancel := rpcContext()
	defer cancel()

	files, err := filesFromUploads(in.Files)
	if err != nil {
		return model.Comment{}, toErrDTO(err)
	}

	res, err := s.client.Create(ctx, token, &comment.CreateRequest{
		CardId:  in.CardId,
		Message: in.Message,
		Files:   files,
	})
	if err != nil {
		return model.Comment{}, toErrDTO(err)
	}
	return commentToModel(res), nil
}

func (s *CommentService) Delete(id int32) error {
	token, err := s.tokens.accessToken()
	if err != nil {
		return err
	}

	ctx, cancel := rpcContext()
	defer cancel()
	return toErrDTO(s.client.Delete(ctx, token, id))
}
