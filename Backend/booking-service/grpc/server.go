package grpc

import (
	"booking-service/database"
	"booking-service/models"
	"context"
	"time"

	pb "github.com/ground-booking/proto"
)

type BookingGRPCServer struct {
	pb.UnimplementedBookingServiceServer
}

func NewBookingGRPCServer() *BookingGRPCServer {
	return &BookingGRPCServer{}
}

// CreateBooking implements the CreateBooking RPC
func (s *BookingGRPCServer) CreateBooking(ctx context.Context, req *pb.CreateBookingRequest) (*pb.BookingResponse, error) {
	booking := models.Booking{
		UserID:       uint(req.UserId),
		FacilityID:   uint(req.FacilityId),
		Date:         req.BookingDate,
		TimeSlot:     req.StartTime + " - " + req.EndTime,
		Notes:        req.Purpose,
		Status:       models.StatusPending,
		FacilityName: "", // Will be populated if needed
		UserName:     "",
		UserEmail:    "",
	}

	if err := database.GetDB().Create(&booking).Error; err != nil {
		return &pb.BookingResponse{
			Success: false,
			Message: "Failed to create booking",
		}, nil
	}

	return &pb.BookingResponse{
		Success: true,
		Message: "Booking created successfully",
		Booking: bookingToProto(&booking),
	}, nil
}

// GetBooking implements the GetBooking RPC
func (s *BookingGRPCServer) GetBooking(ctx context.Context, req *pb.GetBookingRequest) (*pb.BookingResponse, error) {
	var booking models.Booking
	if err := database.GetDB().First(&booking, req.Id).Error; err != nil {
		return &pb.BookingResponse{
			Success: false,
			Message: "Booking not found",
		}, nil
	}

	return &pb.BookingResponse{
		Success: true,
		Message: "Booking retrieved successfully",
		Booking: bookingToProto(&booking),
	}, nil
}

// GetUserBookings implements the GetUserBookings RPC
func (s *BookingGRPCServer) GetUserBookings(ctx context.Context, req *pb.GetUserBookingsRequest) (*pb.GetUserBookingsResponse, error) {
	db := database.GetDB().Where("user_id = ?", req.UserId)

	if req.Status != "" {
		db = db.Where("status = ?", req.Status)
	}

	var bookings []models.Booking
	if err := db.Order("created_at DESC").Find(&bookings).Error; err != nil {
		return &pb.GetUserBookingsResponse{
			Success: false,
			Message: "Failed to fetch bookings",
		}, nil
	}

	pbBookings := make([]*pb.Booking, len(bookings))
	for i, booking := range bookings {
		pbBookings[i] = bookingToProto(&booking)
	}

	return &pb.GetUserBookingsResponse{
		Success:  true,
		Message:  "Bookings retrieved successfully",
		Bookings: pbBookings,
	}, nil
}

// GetFacilityBookings implements the GetFacilityBookings RPC
func (s *BookingGRPCServer) GetFacilityBookings(ctx context.Context, req *pb.GetFacilityBookingsRequest) (*pb.GetFacilityBookingsResponse, error) {
	db := database.GetDB().Where("facility_id = ?", req.FacilityId)

	if req.Date != "" {
		db = db.Where("date = ?", req.Date)
	}

	var bookings []models.Booking
	if err := db.Order("date, time_slot").Find(&bookings).Error; err != nil {
		return &pb.GetFacilityBookingsResponse{
			Success: false,
			Message: "Failed to fetch bookings",
		}, nil
	}

	pbBookings := make([]*pb.Booking, len(bookings))
	for i, booking := range bookings {
		pbBookings[i] = bookingToProto(&booking)
	}

	return &pb.GetFacilityBookingsResponse{
		Success:  true,
		Message:  "Bookings retrieved successfully",
		Bookings: pbBookings,
	}, nil
}

// GetAllBookings implements the GetAllBookings RPC
func (s *BookingGRPCServer) GetAllBookings(ctx context.Context, req *pb.GetAllBookingsRequest) (*pb.GetAllBookingsResponse, error) {
	db := database.GetDB().Model(&models.Booking{})

	if req.Status != "" {
		db = db.Where("status = ?", req.Status)
	}

	var total int64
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

	var bookings []models.Booking
	if err := db.Order("created_at DESC").
		Offset(int(offset)).
		Limit(int(limit)).
		Find(&bookings).Error; err != nil {
		return &pb.GetAllBookingsResponse{
			Success: false,
			Message: "Failed to fetch bookings",
		}, nil
	}

	pbBookings := make([]*pb.Booking, len(bookings))
	for i, booking := range bookings {
		pbBookings[i] = bookingToProto(&booking)
	}

	return &pb.GetAllBookingsResponse{
		Success:  true,
		Message:  "Bookings retrieved successfully",
		Bookings: pbBookings,
		Total:    int32(total),
	}, nil
}

// UpdateBookingStatus implements the UpdateBookingStatus RPC
func (s *BookingGRPCServer) UpdateBookingStatus(ctx context.Context, req *pb.UpdateBookingStatusRequest) (*pb.BookingResponse, error) {
	var booking models.Booking
	if err := database.GetDB().First(&booking, req.Id).Error; err != nil {
		return &pb.BookingResponse{
			Success: false,
			Message: "Booking not found",
		}, nil
	}

	booking.Status = models.BookingStatus(req.Status)

	if err := database.GetDB().Save(&booking).Error; err != nil {
		return &pb.BookingResponse{
			Success: false,
			Message: "Failed to update booking status",
		}, nil
	}

	return &pb.BookingResponse{
		Success: true,
		Message: "Booking status updated successfully",
		Booking: bookingToProto(&booking),
	}, nil
}

// CancelBooking implements the CancelBooking RPC
func (s *BookingGRPCServer) CancelBooking(ctx context.Context, req *pb.CancelBookingRequest) (*pb.BookingResponse, error) {
	var booking models.Booking
	if err := database.GetDB().First(&booking, req.Id).Error; err != nil {
		return &pb.BookingResponse{
			Success: false,
			Message: "Booking not found",
		}, nil
	}

	if booking.UserID != uint(req.UserId) {
		return &pb.BookingResponse{
			Success: false,
			Message: "Unauthorized to cancel this booking",
		}, nil
	}

	if booking.Status == models.StatusCancelled {
		return &pb.BookingResponse{
			Success: false,
			Message: "Booking is already cancelled",
		}, nil
	}

	booking.Status = models.StatusCancelled

	if err := database.GetDB().Save(&booking).Error; err != nil {
		return &pb.BookingResponse{
			Success: false,
			Message: "Failed to cancel booking",
		}, nil
	}

	return &pb.BookingResponse{
		Success: true,
		Message: "Booking cancelled successfully",
		Booking: bookingToProto(&booking),
	}, nil
}

// DeleteBooking implements the DeleteBooking RPC
func (s *BookingGRPCServer) DeleteBooking(ctx context.Context, req *pb.DeleteBookingRequest) (*pb.DeleteBookingResponse, error) {
	if err := database.GetDB().Delete(&models.Booking{}, req.Id).Error; err != nil {
		return &pb.DeleteBookingResponse{
			Success: false,
			Message: "Failed to delete booking",
		}, nil
	}

	return &pb.DeleteBookingResponse{
		Success: true,
		Message: "Booking deleted successfully",
	}, nil
}

// CheckAvailability implements the CheckAvailability RPC
func (s *BookingGRPCServer) CheckAvailability(ctx context.Context, req *pb.CheckAvailabilityRequest) (*pb.CheckAvailabilityResponse, error) {
	var conflictingBookings []models.Booking

	// Check for bookings on the same date, facility, and time slot
	timeSlot := req.StartTime + " - " + req.EndTime
	err := database.GetDB().
		Where("facility_id = ? AND date = ? AND time_slot = ? AND status IN (?)",
			req.FacilityId, req.BookingDate, timeSlot,
			[]string{string(models.StatusPending), string(models.StatusConfirmed)}).
		Find(&conflictingBookings).Error

	if err != nil {
		return &pb.CheckAvailabilityResponse{
			Available: false,
			Message:   "Failed to check availability",
		}, nil
	}

	if len(conflictingBookings) > 0 {
		pbBookings := make([]*pb.Booking, len(conflictingBookings))
		for i, booking := range conflictingBookings {
			pbBookings[i] = bookingToProto(&booking)
		}

		return &pb.CheckAvailabilityResponse{
			Available:           false,
			Message:             "Time slot is not available",
			ConflictingBookings: pbBookings,
		}, nil
	}

	return &pb.CheckAvailabilityResponse{
		Available: true,
		Message:   "Time slot is available",
	}, nil
}

// Helper function
func bookingToProto(booking *models.Booking) *pb.Booking {
	return &pb.Booking{
		Id:           uint32(booking.ID),
		UserId:       uint32(booking.UserID),
		FacilityId:   uint32(booking.FacilityID),
		BookingDate:  booking.Date,
		StartTime:    booking.TimeSlot, // TimeSlot contains the full range
		EndTime:      "",
		Purpose:      booking.Notes,
		Status:       string(booking.Status),
		UserName:     booking.UserName,
		UserEmail:    booking.UserEmail,
		FacilityName: booking.FacilityName,
		FacilityType: "",
		CreatedAt:    booking.CreatedAt.Format(time.RFC3339),
		UpdatedAt:    booking.UpdatedAt.Format(time.RFC3339),
	}
}
