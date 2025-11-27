package routes

import (
	"facility-service/handlers"

	"github.com/gin-gonic/gin"
	"github.com/ground-booking/shared/middleware"
)

func SetupRoutes(router *gin.Engine, facilityHandler *handlers.FacilityHandler, maintenanceHandler *handlers.MaintenanceHandler, jwtSecret string) {
	api := router.Group("/api/v1")
	{
		// Public routes
		facilities := api.Group("/facilities")
		{
			facilities.GET("", facilityHandler.GetAllFacilities)
			facilities.GET("/types", facilityHandler.GetFacilityTypes)
			facilities.GET("/:id", facilityHandler.GetFacility)
			facilities.GET("/:id/timeslots", facilityHandler.GetTimeSlots)
		}

		// Admin only routes (protected)
		admin := api.Group("/facilities")
		admin.Use(middleware.AuthMiddleware(jwtSecret))
		admin.Use(middleware.RoleMiddleware("admin", "staff"))
		{
			admin.POST("", facilityHandler.CreateFacility)
			admin.PUT("/:id", facilityHandler.UpdateFacility)
			admin.DELETE("/:id", facilityHandler.DeleteFacility)
		}

		// Maintenance routes
		maintenance := api.Group("/maintenance")
		{
			// Public - view maintenance schedules
			maintenance.GET("", maintenanceHandler.GetAllMaintenance)
			maintenance.GET("/:id", maintenanceHandler.GetMaintenance)
		}

		// Admin only maintenance routes
		maintenanceAdmin := api.Group("/maintenance")
		maintenanceAdmin.Use(middleware.AuthMiddleware(jwtSecret))
		maintenanceAdmin.Use(middleware.RoleMiddleware("admin", "staff"))
		{
			maintenanceAdmin.POST("", maintenanceHandler.CreateMaintenance)
			maintenanceAdmin.PUT("/:id", maintenanceHandler.UpdateMaintenance)
			maintenanceAdmin.DELETE("/:id", maintenanceHandler.DeleteMaintenance)
		}
	}
}
