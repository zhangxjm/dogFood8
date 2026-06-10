package handlers

import (
	"database/sql"
	"edge-gateway/internal/config"
)

type Handler struct {
	db  *sql.DB
	cfg *config.Config
}

func NewHandler(db *sql.DB, cfg *config.Config) *Handler {
	return &Handler{db: db, cfg: cfg}
}

func (h *Handler) DB() *sql.DB {
	return h.db
}
