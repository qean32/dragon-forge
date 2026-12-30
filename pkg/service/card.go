package service

import (
	"google.golang.org/grpc"

	card "dragonforge/gen/api/card"
	file "dragonforge/gen/api/file"
	"dragonforge/pkg/client"
	"dragonforge/pkg/model"
)

type CardService struct {
	client *client.CardClient
	tokens *TokenService
}

func NewCardService(conn *grpc.ClientConn, tokens *TokenService) *CardService {
	return &CardService{client: client.NewCardClient(conn), tokens: tokens}
}

func (s *CardService) Create(in CreateInput) (model.Card, error) {
	token, err := s.tokens.accessToken()
	if err != nil {
		return model.Card{}, err
	}

	ctx, cancel := rpcContext()
	defer cancel()

	label, err := fileFromUpload(in.Label)
	if err != nil {
		return model.Card{}, toErrDTO(err)
	}
	gallery, err := filesFromUploads(in.Gallery)
	if err != nil {
		return model.Card{}, toErrDTO(err)
	}

	res, err := s.client.Create(ctx, token, &card.CreateRequest{
		CategoryId:                   in.CategoryId,
		SubCategoryId:                in.SubCategoryId,
		Name:                         in.Name,
		Subtitle:                     in.Subtitle,
		Description:                  in.Description,
		Label:                        label,
		Gallery:                      gallery,
		TagIds:                       in.TagIds,
		RelatedIds:                   in.RelatedIds,
		Attributes:                   in.Attributes,
		ComplitedAttributePatternIds: in.ComplitedAttributePatternIds,
	})
	if err != nil {
		return model.Card{}, toErrDTO(err)
	}
	return cardToModel(res), nil
}

func (s *CardService) Get(id int32) (model.Card, error) {
	ctx, cancel := rpcContext()
	defer cancel()

	res, err := s.client.Get(ctx, id)
	if err != nil {
		return model.Card{}, toErrDTO(err)
	}
	return cardToModel(res), nil
}

func (s *CardService) GetList(skip, take int32, categoryId, subCategoryId, authorId *int32, search *string, tagIds []int32) (ListResult[model.Card], error) {
	token, err := s.tokens.accessToken()
	if err != nil {
		return ListResult[model.Card]{}, err
	}

	ctx, cancel := rpcContext()
	defer cancel()

	res, err := s.client.GetList(ctx, token, &card.GetListRequest{
		Skip:          skip,
		Take:          take,
		CategoryId:    categoryId,
		SubCategoryId: subCategoryId,
		AuthorId:      authorId,
		Search:        search,
		TagIds:        tagIds,
	})
	if err != nil {
		return ListResult[model.Card]{Data: []model.Card{}, Total: res.GetTotal()}, toErrDTO(err)
	}
	return mapList(res.GetData(), res.GetTotal(), cardToModel), nil
}

func (s *CardService) Update(in UpdateInput) (model.Card, error) {
	token, err := s.tokens.accessToken()
	if err != nil {
		return model.Card{}, err
	}

	ctx, cancel := rpcContext()
	defer cancel()

	pb := &card.UpdateRequest{
		Id:                           in.Id,
		CategoryId:                   in.CategoryId,
		SubCategoryId:                in.SubCategoryId,
		Name:                         in.Name,
		Subtitle:                     in.Subtitle,
		Description:                  in.Description,
		TagIds:                       in.TagIds,
		RelatedIds:                   in.RelatedIds,
		GalleryUrls:                  in.GalleryUrls,
		ComplitedAttributePatternIds: in.ComplitedAttributePatternIds,
	}

	if in.Attributes != "" {
		pb.Attributes = in.Attributes
	}
	if in.Label != nil {
		label, err := fileFromUpload(in.Label)
		if err != nil {
			return model.Card{}, toErrDTO(err)
		}
		pb.Label = label
	}
	if in.Gallery != nil {
		gallery, err := filesFromUploads(in.Gallery)
		if err != nil {
			return model.Card{}, toErrDTO(err)
		}
		pb.Gallery = gallery
	}

	res, err := s.client.Update(ctx, token, pb)
	if err != nil {
		return model.Card{}, toErrDTO(err)
	}
	return cardToModel(res), nil
}

func (s *CardService) Delete(id int32) error {
	token, err := s.tokens.accessToken()
	if err != nil {
		return err
	}

	ctx, cancel := rpcContext()
	defer cancel()
	return toErrDTO(s.client.Delete(ctx, token, id))
}

type FileUploadInput struct {
	Filename string `json:"filename"`
	MimeType string `json:"mimeType"`
	Content  []byte `json:"content"`
}

type CreateInput struct {
	CategoryId    int32             `json:"categoryId"`
	SubCategoryId int32             `json:"subCategoryId"`
	Name          string            `json:"name"`
	Subtitle      string            `json:"subtitle"`
	Description   string            `json:"description"`
	Label         *FileUploadInput  `json:"label"`
	Gallery       []FileUploadInput `json:"gallery"`
	TagIds        []int32           `json:"tagIds"`
	RelatedIds    []int32           `json:"relatedIds"`
	Attributes    string            `json:"attributes"`

	ComplitedAttributePatternIds []int32 `json:"complitedAttributePatternIds"`
}

type UpdateInput struct {
	Id            int32             `json:"id"`
	CategoryId    *int32            `json:"categoryId"`
	SubCategoryId *int32            `json:"subCategoryId"`
	Name          *string           `json:"name"`
	Subtitle      *string           `json:"subtitle"`
	Description   *string           `json:"description"`
	Label         *FileUploadInput  `json:"label"`
	Gallery       []FileUploadInput `json:"gallery"`
	GalleryUrls   []string          `json:"galleryUrls"`
	TagIds        []int32           `json:"tagIds"`
	RelatedIds    []int32           `json:"relatedIds"`
	Attributes    string            `json:"attributes"`

	ComplitedAttributePatternIds []int32 `json:"complitedAttributePatternIds"`
}

func fileFromUpload(f *FileUploadInput) (*file.FileUpload, error) {
	if f == nil {
		return nil, nil
	}
	if f.Filename == "" {
		return nil, errInvalidFile("filename required")
	}
	if len(f.Content) == 0 {
		return nil, errInvalidFile("content required")
	}
	return &file.FileUpload{
		Filename: f.Filename,
		MimeType: f.MimeType,
		Content:  f.Content,
	}, nil
}

func filesFromUploads(files []FileUploadInput) ([]*file.FileUpload, error) {
	if len(files) == 0 {
		return nil, nil
	}
	out := make([]*file.FileUpload, 0, len(files))
	for i := range files {
		f, err := fileFromUpload(&files[i])
		if err != nil {
			return nil, err
		}
		out = append(out, f)
	}
	return out, nil
}

func (s *CardService) AddRelation(sourceID, targetID int32) (model.Card, error) {
	token, err := s.tokens.accessToken()
	if err != nil {
		return model.Card{}, err
	}
	ctx, cancel := rpcContext()
	defer cancel()
	res, err := s.client.AddRelation(ctx, token, sourceID, targetID)
	if err != nil {
		return model.Card{}, toErrDTO(err)
	}
	return cardToModel(res), nil
}
