package routes

import (
	"booking-service/handlers"

	"github.com/gin-gonic/gin"
	"github.com/ground-booking/shared/middleware"
)

func SetupRoutes(router *gin.Engine, bookingHandler *handlers.BookingHandler, calendarHandler *handlers.CalendarHandler, jwtSecret string) {
	api := router.Group("/api/v1")
	api.Use(middleware.AuthMiddleware(jwtSecret))
	{
		bookings := api.Group("/bookings")
		{
			// User-only routes - admins cannot create bookings
			bookings.POST("", middleware.RoleMiddleware("user"), bookingHandler.CreateBooking)
			bookings.PUT("/:id", middleware.RoleMiddleware("user"), bookingHandler.UpdateBooking)

			// Routes accessible to both users and admins
			bookings.GET("", bookingHandler.GetAllBookings)
			bookings.GET("/history", bookingHandler.GetUserHistory)
			bookings.GET("/available-slots", bookingHandler.GetAvailableSlots)
			bookings.GET("/:id", bookingHandler.GetBooking)
			bookings.DELETE("/:id", bookingHandler.CancelBooking)

			// Calendar routes
			bookings.GET("/calendar", calendarHandler.GetCalendarBookings)
			bookings.GET("/available-slots-detailed", calendarHandler.GetEnhancedAvailableSlots)
			bookings.GET("/statistics", calendarHandler.GetBookingStatistics)
		}

		// Admin/Staff only routes
		admin := api.Group("/bookings")
		admin.Use(middleware.RoleMiddleware("admin", "staff"))
		{
			admin.PATCH("/:id/status", bookingHandler.UpdateBookingStatus)
		}
	}
}
