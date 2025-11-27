package routes

import (
	"auth-service/handlers"

	"github.com/gin-gonic/gin"
	"github.com/ground-booking/shared/middleware"
)

func SetupRoutes(router *gin.Engine, authHandler *handlers.AuthHandler, jwtSecret string) {
	api := router.Group("/api/v1")
	{
		// Public routes
		auth := api.Group("/auth")
		{
			auth.POST("/register", authHandler.Register)
			auth.POST("/login", authHandler.Login)
		}

		// Admin login route
		admin := api.Group("/admin")
		{
			admin.POST("/login", authHandler.AdminLogin)
		}

		// Protected routes
		protected := api.Group("/auth")
		protected.Use(middleware.AuthMiddleware(jwtSecret))
		{
			protected.GET("/profile", authHandler.GetProfile)
			protected.PUT("/profile", authHandler.UpdateProfile)
		}

		// Admin only routes
		adminProtected := api.Group("/users")
		adminProtected.Use(middleware.AuthMiddleware(jwtSecret))
		adminProtected.Use(middleware.RoleMiddleware("admin"))
		{
			adminProtected.GET("", authHandler.GetAllUsers)
			adminProtected.DELETE("/:id", authHandler.DeleteUser)
		}

		// Internal service route (authenticated but not admin-only)
		internalUsers := api.Group("/users")
		internalUsers.Use(middleware.AuthMiddleware(jwtSecret))
		{
			internalUsers.GET("/:id", authHandler.GetUserByID)
		}
	}
}
