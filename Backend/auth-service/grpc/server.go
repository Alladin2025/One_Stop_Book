package grpc

import (
	"auth-service/database"
	"auth-service/models"
	"context"

	pb "github.com/ground-booking/proto"

	"github.com/ground-booking/shared/middleware"
	"github.com/ground-booking/shared/utils"
)

type AuthGRPCServer struct {
	pb.UnimplementedAuthServiceServer
	JWTSecret     string
	JWTExpiration int
}

func NewAuthGRPCServer(jwtSecret string, jwtExpiration int) *AuthGRPCServer {
	return &AuthGRPCServer{
		JWTSecret:     jwtSecret,
		JWTExpiration: jwtExpiration,
	}
}

// Login implements the Login RPC
func (s *AuthGRPCServer) Login(ctx context.Context, req *pb.LoginRequest) (*pb.LoginResponse, error) {
	var user models.User
	if err := database.GetDB().Where("email = ?", req.Email).First(&user).Error; err != nil {
		return &pb.LoginResponse{
			Success: false,
			Message: "Invalid credentials",
		}, nil
	}

	if !user.CheckPassword(req.Password) {
		return &pb.LoginResponse{
			Success: false,
			Message: "Invalid credentials",
		}, nil
	}

	if !user.IsActive {
		return &pb.LoginResponse{
			Success: false,
			Message: "Account is inactive",
		}, nil
	}

	token, err := middleware.GenerateToken(user.ID, user.Email, string(user.Role), s.JWTSecret, s.JWTExpiration)
	if err != nil {
		return &pb.LoginResponse{
			Success: false,
			Message: "Failed to generate token",
		}, nil
	}

	return &pb.LoginResponse{
		Success: true,
		Message: "Login successful",
		Token:   token,
		User:    userToProto(&user),
	}, nil
}

// Register implements the Register RPC
func (s *AuthGRPCServer) Register(ctx context.Context, req *pb.RegisterRequest) (*pb.RegisterResponse, error) {
	if !utils.ValidateEmail(req.Email) {
		return &pb.RegisterResponse{
			Success: false,
			Message: "Invalid email format",
		}, nil
	}

	if valid, msg := utils.ValidatePassword(req.Password); !valid {
		return &pb.RegisterResponse{
			Success: false,
			Message: msg,
		}, nil
	}

	var existingUser models.User
	if err := database.GetDB().Where("email = ?", req.Email).First(&existingUser).Error; err == nil {
		return &pb.RegisterResponse{
			Success: false,
			Message: "User already exists",
		}, nil
	}

	user := models.User{
		Name:     utils.SanitizeString(req.Name),
		Email:    req.Email,
		Password: req.Password,
		Role:     models.RoleUser,
		Phone:    req.Phone,
		IsActive: true,
	}

	if err := user.HashPassword(); err != nil {
		return &pb.RegisterResponse{
			Success: false,
			Message: "Failed to hash password",
		}, nil
	}

	if err := database.GetDB().Create(&user).Error; err != nil {
		return &pb.RegisterResponse{
			Success: false,
			Message: "Failed to create user",
		}, nil
	}

	token, err := middleware.GenerateToken(user.ID, user.Email, string(user.Role), s.JWTSecret, s.JWTExpiration)
	if err != nil {
		return &pb.RegisterResponse{
			Success: false,
			Message: "User created but failed to generate token",
		}, nil
	}

	return &pb.RegisterResponse{
		Success: true,
		Message: "User registered successfully",
		Token:   token,
		User:    userToProto(&user),
	}, nil
}

// GetUserByID implements the GetUserByID RPC
func (s *AuthGRPCServer) GetUserByID(ctx context.Context, req *pb.GetUserRequest) (*pb.UserResponse, error) {
	var user models.User
	if err := database.GetDB().First(&user, req.Id).Error; err != nil {
		return &pb.UserResponse{
			Success: false,
			Message: "User not found",
		}, nil
	}

	return &pb.UserResponse{
		Success: true,
		Message: "User retrieved successfully",
		User:    userToProto(&user),
	}, nil
}

// GetUserByEmail implements the GetUserByEmail RPC
func (s *AuthGRPCServer) GetUserByEmail(ctx context.Context, req *pb.GetUserByEmailRequest) (*pb.UserResponse, error) {
	var user models.User
	if err := database.GetDB().Where("email = ?", req.Email).First(&user).Error; err != nil {
		return &pb.UserResponse{
			Success: false,
			Message: "User not found",
		}, nil
	}

	return &pb.UserResponse{
		Success: true,
		Message: "User retrieved successfully",
		User:    userToProto(&user),
	}, nil
}

// UpdateUser implements the UpdateUser RPC
func (s *AuthGRPCServer) UpdateUser(ctx context.Context, req *pb.UpdateUserRequest) (*pb.UserResponse, error) {
	var user models.User
	if err := database.GetDB().First(&user, req.Id).Error; err != nil {
		return &pb.UserResponse{
			Success: false,
			Message: "User not found",
		}, nil
	}

	user.Name = utils.SanitizeString(req.Name)
	user.Email = req.Email
	user.Phone = req.Phone

	if err := database.GetDB().Save(&user).Error; err != nil {
		return &pb.UserResponse{
			Success: false,
			Message: "Failed to update user",
		}, nil
	}

	return &pb.UserResponse{
		Success: true,
		Message: "User updated successfully",
		User:    userToProto(&user),
	}, nil
}

// DeleteUser implements the DeleteUser RPC
func (s *AuthGRPCServer) DeleteUser(ctx context.Context, req *pb.DeleteUserRequest) (*pb.DeleteUserResponse, error) {
	if err := database.GetDB().Delete(&models.User{}, req.Id).Error; err != nil {
		return &pb.DeleteUserResponse{
			Success: false,
			Message: "Failed to delete user",
		}, nil
	}

	return &pb.DeleteUserResponse{
		Success: true,
		Message: "User deleted successfully",
	}, nil
}

// GetAllUsers implements the GetAllUsers RPC
func (s *AuthGRPCServer) GetAllUsers(ctx context.Context, req *pb.GetAllUsersRequest) (*pb.GetAllUsersResponse, error) {
	var users []models.User
	var total int64

	db := database.GetDB().Model(&models.User{})
	db.Count(&total)

	page := req.Page
	if page <= 0 {
		page = 1
	}
	limit := req.Limit
	if limit <= 0 {
		limit = 10
	}

	offset := (page - 1) * limit
	if err := db.Offset(int(offset)).Limit(int(limit)).Find(&users).Error; err != nil {
		return &pb.GetAllUsersResponse{
			Success: false,
			Message: "Failed to fetch users",
		}, nil
	}

	pbUsers := make([]*pb.User, len(users))
	for i, user := range users {
		pbUsers[i] = userToProto(&user)
	}

	return &pb.GetAllUsersResponse{
		Success: true,
		Message: "Users retrieved successfully",
		Users:   pbUsers,
		Total:   int32(total),
	}, nil
}

// UpdateUserRole implements the UpdateUserRole RPC
func (s *AuthGRPCServer) UpdateUserRole(ctx context.Context, req *pb.UpdateUserRoleRequest) (*pb.UserResponse, error) {
	var user models.User
	if err := database.GetDB().First(&user, req.Id).Error; err != nil {
		return &pb.UserResponse{
			Success: false,
			Message: "User not found",
		}, nil
	}

	user.Role = models.Role(req.Role)

	if err := database.GetDB().Save(&user).Error; err != nil {
		return &pb.UserResponse{
			Success: false,
			Message: "Failed to update user role",
		}, nil
	}

	return &pb.UserResponse{
		Success: true,
		Message: "User role updated successfully",
		User:    userToProto(&user),
	}, nil
}

// ValidateToken implements the ValidateToken RPC
func (s *AuthGRPCServer) ValidateToken(ctx context.Context, req *pb.ValidateTokenRequest) (*pb.ValidateTokenResponse, error) {
	claims, err := middleware.ValidateToken(req.Token, s.JWTSecret)
	if err != nil {
		return &pb.ValidateTokenResponse{
			Valid: false,
		}, nil
	}

	return &pb.ValidateTokenResponse{
		Valid:  true,
		UserId: uint32(claims.UserID),
		Email:  claims.Email,
		Role:   claims.Role,
	}, nil
}

// Helper function to convert User model to protobuf
func userToProto(user *models.User) *pb.User {
	return &pb.User{
		Id:        uint32(user.ID),
		Name:      user.Name,
		Email:     user.Email,
		Role:      string(user.Role),
		Phone:     user.Phone,
		CreatedAt: user.CreatedAt.Format("2006-01-02 15:04:05"),
		UpdatedAt: user.UpdatedAt.Format("2006-01-02 15:04:05"),
	}
}
