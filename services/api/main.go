package main

import (
	"os"

	"github.com/gofiber/fiber/v2"
)

func main() {
	app := fiber.New()

	app.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"ok":   true,
			"name": "bisound-api",
		})
	})

	// TODO V1
	// - Auth (JWT + refresh)
	// - Sync playlists
	// - User profile

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	_ = app.Listen(":" + port)
}
