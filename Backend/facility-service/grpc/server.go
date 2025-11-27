package grpc

import (
	"context"
	"facility-service/database"
	"facility-service/models"

	pb "github.com/ground-booking/proto"
)

type FacilityGRPCServer struct {
	pb.UnimplementedFacilityServiceServer
}

func NewFacilityGRPCServer() *FacilityGRPCServer {
	return &FacilityGRPCServer{}
}

// GetFacility implements the GetFacility RPC
func (s *FacilityGRPCServer) GetFacility(ctx context.Context, req *pb.GetFacilityRequest) (*pb.FacilityResponse, error) {
	var facility models.Facility
	if err := database.GetDB().First(&facility, req.Id).Error; err != nil {
		return &pb.FacilityResponse{
			Success: false,
			Message: "Facility not found",
		}, nil
	}

	return &pb.FacilityResponse{
		Success:  true,
		Message:  "Facility retrieved successfully",
		Facility: facilityToProto(&facility),
	}, nil
}

// GetAllFacilities implements the GetAllFacilities RPC
func (s *FacilityGRPCServer) GetAllFacilities(ctx context.Context, req *pb.GetAllFacilitiesRequest) (*pb.GetAllFacilitiesResponse, error) {
	db := database.GetDB()

	if req.Type != "" {
		db = db.Where("type = ?", req.Type)
	}
	if req.College != "" {
		db = db.Where("college = ?", req.College)
	}
	if req.AvailableOnly {
		db = db.Where("is_available = ?", true)
	}

	var facilities []models.Facility
	if err := db.Find(&facilities).Error; err != nil {
		return &pb.GetAllFacilitiesResponse{
			Success: false,
			Message: "Failed to fetch facilities",
		}, nil
	}

	pbFacilities := make([]*pb.Facility, len(facilities))
	for i, facility := range facilities {
		pbFacilities[i] = facilityToProto(&facility)
	}

	return &pb.GetAllFacilitiesResponse{
		Success:    true,
		Message:    "Facilities retrieved successfully",
		Facilities: pbFacilities,
	}, nil
}

// CreateFacility implements the CreateFacility RPC
func (s *FacilityGRPCServer) CreateFacility(ctx context.Context, req *pb.CreateFacilityRequest) (*pb.FacilityResponse, error) {
	facility := models.Facility{
		Name:        req.Name,
		Type:        models.FacilityType(req.Type),
		Location:    req.Location,
		College:     req.College,
		OpenTime:    req.OpenTime,
		CloseTime:   req.CloseTime,
		ImageURL:    req.ImageUrl,
		Description: req.Description,
		IsAvailable: true,
		Status:      "active",
	}

	if err := database.GetDB().Create(&facility).Error; err != nil {
		return &pb.FacilityResponse{
			Success: false,
			Message: "Failed to create facility",
		}, nil
	}

	return &pb.FacilityResponse{
		Success:  true,
		Message:  "Facility created successfully",
		Facility: facilityToProto(&facility),
	}, nil
}

// UpdateFacility implements the UpdateFacility RPC
func (s *FacilityGRPCServer) UpdateFacility(ctx context.Context, req *pb.UpdateFacilityRequest) (*pb.FacilityResponse, error) {
	var facility models.Facility
	if err := database.GetDB().First(&facility, req.Id).Error; err != nil {
		return &pb.FacilityResponse{
			Success: false,
			Message: "Facility not found",
		}, nil
	}

	facility.Name = req.Name
	facility.Type = models.FacilityType(req.Type)
	facility.Location = req.Location
	facility.College = req.College
	facility.OpenTime = req.OpenTime
	facility.CloseTime = req.CloseTime
	facility.ImageURL = req.ImageUrl
	facility.Description = req.Description
	if req.Status != "" {
		facility.Status = req.Status
	}

	if err := database.GetDB().Save(&facility).Error; err != nil {
		return &pb.FacilityResponse{
			Success: false,
			Message: "Failed to update facility",
		}, nil
	}

	return &pb.FacilityResponse{
		Success:  true,
		Message:  "Facility updated successfully",
		Facility: facilityToProto(&facility),
	}, nil
}

// DeleteFacility implements the DeleteFacility RPC
func (s *FacilityGRPCServer) DeleteFacility(ctx context.Context, req *pb.DeleteFacilityRequest) (*pb.DeleteFacilityResponse, error) {
	if err := database.GetDB().Delete(&models.Facility{}, req.Id).Error; err != nil {
		return &pb.DeleteFacilityResponse{
			Success: false,
			Message: "Failed to delete facility",
		}, nil
	}

	return &pb.DeleteFacilityResponse{
		Success: true,
		Message: "Facility deleted successfully",
	}, nil
}

// UpdateFacilityAvailability implements the UpdateFacilityAvailability RPC
func (s *FacilityGRPCServer) UpdateFacilityAvailability(ctx context.Context, req *pb.UpdateAvailabilityRequest) (*pb.FacilityResponse, error) {
	var facility models.Facility
	if err := database.GetDB().First(&facility, req.Id).Error; err != nil {
		return &pb.FacilityResponse{
			Success: false,
			Message: "Facility not found",
		}, nil
	}

	facility.IsAvailable = req.IsAvailable

	if err := database.GetDB().Save(&facility).Error; err != nil {
		return &pb.FacilityResponse{
			Success: false,
			Message: "Failed to update facility availability",
		}, nil
	}

	return &pb.FacilityResponse{
		Success:  true,
		Message:  "Facility availability updated successfully",
		Facility: facilityToProto(&facility),
	}, nil
}

// CreateMaintenance implements the CreateMaintenance RPC
func (s *FacilityGRPCServer) CreateMaintenance(ctx context.Context, req *pb.CreateMaintenanceRequest) (*pb.MaintenanceResponse, error) {
	maintenance := models.Maintenance{
		FacilityID:  uint(req.FacilityId),
		StartDate:   req.StartDate,
		EndDate:     req.EndDate,
		Description: req.Description,
		Status:      "scheduled",
	}

	if err := database.GetDB().Create(&maintenance).Error; err != nil {
		return &pb.MaintenanceResponse{
			Success: false,
			Message: "Failed to create maintenance schedule",
		}, nil
	}

	return &pb.MaintenanceResponse{
		Success:     true,
		Message:     "Maintenance scheduled successfully",
		Maintenance: maintenanceToProto(&maintenance),
	}, nil
}

// GetMaintenanceSchedule implements the GetMaintenanceSchedule RPC
func (s *FacilityGRPCServer) GetMaintenanceSchedule(ctx context.Context, req *pb.GetMaintenanceRequest) (*pb.GetMaintenanceResponse, error) {
	var schedules []models.Maintenance
	if err := database.GetDB().Where("facility_id = ?", req.FacilityId).Find(&schedules).Error; err != nil {
		return &pb.GetMaintenanceResponse{
			Success: false,
			Message: "Failed to fetch maintenance schedules",
		}, nil
	}

	pbSchedules := make([]*pb.Maintenance, len(schedules))
	for i, schedule := range schedules {
		pbSchedules[i] = maintenanceToProto(&schedule)
	}

	return &pb.GetMaintenanceResponse{
		Success:   true,
		Message:   "Maintenance schedules retrieved successfully",
		Schedules: pbSchedules,
	}, nil
}

// UpdateMaintenance implements the UpdateMaintenance RPC
func (s *FacilityGRPCServer) UpdateMaintenance(ctx context.Context, req *pb.UpdateMaintenanceRequest) (*pb.MaintenanceResponse, error) {
	var maintenance models.Maintenance
	if err := database.GetDB().First(&maintenance, req.Id).Error; err != nil {
		return &pb.MaintenanceResponse{
			Success: false,
			Message: "Maintenance schedule not found",
		}, nil
	}

	maintenance.StartDate = req.StartDate
	maintenance.EndDate = req.EndDate
	maintenance.Description = req.Description
	if req.Status != "" {
		maintenance.Status = models.MaintenanceStatus(req.Status)
	}

	if err := database.GetDB().Save(&maintenance).Error; err != nil {
		return &pb.MaintenanceResponse{
			Success: false,
			Message: "Failed to update maintenance schedule",
		}, nil
	}

	return &pb.MaintenanceResponse{
		Success:     true,
		Message:     "Maintenance schedule updated successfully",
		Maintenance: maintenanceToProto(&maintenance),
	}, nil
}

// DeleteMaintenance implements the DeleteMaintenance RPC
func (s *FacilityGRPCServer) DeleteMaintenance(ctx context.Context, req *pb.DeleteMaintenanceRequest) (*pb.DeleteMaintenanceResponse, error) {
	if err := database.GetDB().Delete(&models.Maintenance{}, req.Id).Error; err != nil {
		return &pb.DeleteMaintenanceResponse{
			Success: false,
			Message: "Failed to delete maintenance schedule",
		}, nil
	}

	return &pb.DeleteMaintenanceResponse{
		Success: true,
		Message: "Maintenance schedule deleted successfully",
	}, nil
}

// Helper functions
func facilityToProto(facility *models.Facility) *pb.Facility {
	return &pb.Facility{
		Id:          uint32(facility.ID),
		Name:        facility.Name,
		Type:        string(facility.Type),
		Location:    facility.Location,
		College:     facility.College,
		OpenTime:    facility.OpenTime,
		CloseTime:   facility.CloseTime,
		ImageUrl:    facility.ImageURL,
		Description: facility.Description,
		IsAvailable: facility.IsAvailable,
		Status:      facility.Status,
		CreatedAt:   facility.CreatedAt.Format("2006-01-02 15:04:05"),
		UpdatedAt:   facility.UpdatedAt.Format("2006-01-02 15:04:05"),
	}
}

func maintenanceToProto(maintenance *models.Maintenance) *pb.Maintenance {
	return &pb.Maintenance{
		Id:          uint32(maintenance.ID),
		FacilityId:  uint32(maintenance.FacilityID),
		StartDate:   maintenance.StartDate,
		EndDate:     maintenance.EndDate,
		Description: maintenance.Description,
		Status:      string(maintenance.Status),
		CreatedAt:   maintenance.CreatedAt.Format("2006-01-02 15:04:05"),
		UpdatedAt:   maintenance.UpdatedAt.Format("2006-01-02 15:04:05"),
	}
}
