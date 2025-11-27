package utils

import (
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestValidateEmail(t *testing.T) {
	tests := []struct {
		name     string
		email    string
		expected bool
	}{
		{"valid email", "test@example.com", true},
		{"valid email with subdomain", "user@mail.example.com", true},
		{"valid email with plus", "user+tag@example.com", true},
		{"invalid email - no @", "testexample.com", false},
		{"invalid email - no domain", "test@", false},
		{"invalid email - no username", "@example.com", false},
		{"invalid email - spaces", "test @example.com", false},
		{"invalid email - multiple @", "test@@example.com", false},
		{"empty email", "", false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := ValidateEmail(tt.email)
			assert.Equal(t, tt.expected, result, "ValidateEmail(%s) = %v, want %v", tt.email, result, tt.expected)
		})
	}
}

func TestValidatePassword(t *testing.T) {
	tests := []struct {
		name        string
		password    string
		expectedOk  bool
		expectedMsg string
	}{
		{
			name:        "valid password",
			password:    "Password123",
			expectedOk:  true,
			expectedMsg: "",
		},
		{
			name:        "password minimum 6 characters",
			password:    "Pass12",
			expectedOk:  true,
			expectedMsg: "",
		},
		{
			name:        "too short password",
			password:    "Pass1",
			expectedOk:  false,
			expectedMsg: "Password must be at least 6 characters long",
		},
		{
			name:        "empty password",
			password:    "",
			expectedOk:  false,
			expectedMsg: "Password must be at least 6 characters long",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ok, msg := ValidatePassword(tt.password)
			assert.Equal(t, tt.expectedOk, ok)
			assert.Equal(t, tt.expectedMsg, msg)
		})
	}
}

func TestSanitizeString(t *testing.T) {
	tests := []struct {
		name     string
		input    string
		expected string
	}{
		{
			"removes leading/trailing spaces",
			"  test  ",
			"test",
		},
		{
			"preserves normal text",
			"Hello World",
			"Hello World",
		},
		{
			"handles empty string",
			"",
			"",
		},
		{
			"preserves text with special characters",
			"test@example.com",
			"test@example.com",
		},
		{
			"removes only outer spaces",
			"  hello world  ",
			"hello world",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := SanitizeString(tt.input)
			assert.Equal(t, tt.expected, result)
		})
	}
}
