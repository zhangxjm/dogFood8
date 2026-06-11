package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/labstack/echo/v4"
	"github.com/labstack/echo/v4/middleware"
)

type ApiResponse struct {
	Code    int         `json:"code"`
	Message string      `json:"message"`
	Data    interface{} `json:"data"`
}

type CaseInfo struct {
	ID          int    `json:"id"`
	CaseNumber  string `json:"case_number"`
	CaseName    string `json:"case_name"`
	CaseType    string `json:"case_type"`
	Status      string `json:"status"`
	Description string `json:"description"`
	Plaintiff   string `json:"plaintiff"`
	Defendant   string `json:"defendant"`
	Judge       string `json:"judge"`
	CreatedAt   string `json:"created_at"`
}

type EvidenceInfo struct {
	ID            int    `json:"id"`
	CaseID        int    `json:"case_id"`
	EvidenceName  string `json:"evidence_name"`
	EvidenceType  string `json:"evidence_type"`
	FileHash      string `json:"file_hash"`
	Submitter     string `json:"submitter"`
	SubmitTime    string `json:"submit_time"`
	VerifyStatus  string `json:"verify_status"`
	OnChain       bool   `json:"on_chain"`
	ChainHash     string `json:"chain_hash"`
	ChainBlock    string `json:"chain_block"`
}

type BlockInfo struct {
	Index        int    `json:"index"`
	PreviousHash string `json:"previous_hash"`
	Hash         string `json:"hash"`
	Timestamp    string `json:"timestamp"`
	Validator    string `json:"validator"`
	Nonce        int    `json:"nonce"`
}

type DashboardStats struct {
	TotalCases      int `json:"total_cases"`
	TotalEvidences  int `json:"total_evidences"`
	TotalBlocks     int `json:"total_blocks"`
	TotalTxns       int `json:"total_transactions"`
	OnChainCount    int `json:"on_chain_count"`
	VerifiedCount   int `json:"verified_count"`
	NodeCount       int `json:"node_count"`
}

var (
	cases     []CaseInfo
	evidences []EvidenceInfo
	blocks    []BlockInfo
)

func initMockData() {
	cases = []CaseInfo{
		{ID: 1, CaseNumber: "AJ2024001", CaseName: "合同纠纷案", CaseType: "civil", Status: "processing", Description: "关于商业合同履行的争议", Plaintiff: "张三", Defendant: "李四", Judge: "王法官", CreatedAt: "2024-01-15T10:00:00Z"},
		{ID: 2, CaseNumber: "AJ2024002", CaseName: "知识产权侵权案", CaseType: "intellectual", Status: "pending", Description: "软件著作权侵权纠纷", Plaintiff: "科技有限公司", Defendant: "某网络公司", Judge: "", CreatedAt: "2024-02-20T14:30:00Z"},
		{ID: 3, CaseNumber: "AJ2024003", CaseName: "民间借贷纠纷案", CaseType: "civil", Status: "closed", Description: "民间借贷还款纠纷", Plaintiff: "王五", Defendant: "赵六", Judge: "李法官", CreatedAt: "2024-01-10T09:00:00Z"},
		{ID: 4, CaseNumber: "AJ2024004", CaseName: "劳动争议案", CaseType: "labor", Status: "processing", Description: "劳动合同解除争议", Plaintiff: "陈七", Defendant: "某企业公司", Judge: "周法官", CreatedAt: "2024-03-05T11:20:00Z"},
		{ID: 5, CaseNumber: "AJ2024005", CaseName: "房产纠纷案", CaseType: "real_estate", Status: "pending", Description: "房屋买卖纠纷", Plaintiff: "刘八", Defendant: "孙九", Judge: "", CreatedAt: "2024-03-10T15:45:00Z"},
	}

	evidences = []EvidenceInfo{
		{ID: 1, CaseID: 1, EvidenceName: "合同原件.pdf", EvidenceType: "contract", FileHash: "a1b2c3d4e5f6", Submitter: "张三", SubmitTime: "2024-01-16T10:00:00Z", VerifyStatus: "verified", OnChain: true, ChainHash: "tx123", ChainBlock: "5"},
		{ID: 2, CaseID: 1, EvidenceName: "付款凭证.jpg", EvidenceType: "image", FileHash: "f6e5d4c3b2a1", Submitter: "张三", SubmitTime: "2024-01-17T11:30:00Z", VerifyStatus: "verified", OnChain: true, ChainHash: "tx124", ChainBlock: "5"},
		{ID: 3, CaseID: 2, EvidenceName: "软件源代码.zip", EvidenceType: "other", FileHash: "abc123def456", Submitter: "科技有限公司", SubmitTime: "2024-02-21T09:00:00Z", VerifyStatus: "unverified", OnChain: false, ChainHash: "", ChainBlock: ""},
		{ID: 4, CaseID: 3, EvidenceName: "借条原件.jpg", EvidenceType: "image", FileHash: "xyz789uvw012", Submitter: "王五", SubmitTime: "2024-01-11T14:00:00Z", VerifyStatus: "verified", OnChain: true, ChainHash: "tx100", ChainBlock: "3"},
		{ID: 5, CaseID: 4, EvidenceName: "劳动合同.pdf", EvidenceType: "document", FileHash: "mno345pqr678", Submitter: "陈七", SubmitTime: "2024-03-06T10:30:00Z", VerifyStatus: "unverified", OnChain: true, ChainHash: "tx150", ChainBlock: "8"},
	}

	blocks = []BlockInfo{
		{Index: 0, PreviousHash: "0", Hash: "genesis_hash_0000", Timestamp: "2024-01-01T00:00:00Z", Validator: "system", Nonce: 0},
		{Index: 1, PreviousHash: "genesis_hash_0000", Hash: "block_1_hash_0000", Timestamp: "2024-01-10T10:00:00Z", Validator: "node1", Nonce: 1234},
		{Index: 2, PreviousHash: "block_1_hash_0000", Hash: "block_2_hash_0000", Timestamp: "2024-01-15T14:00:00Z", Validator: "node2", Nonce: 5678},
		{Index: 3, PreviousHash: "block_2_hash_0000", Hash: "block_3_hash_0000", Timestamp: "2024-01-20T09:00:00Z", Validator: "node1", Nonce: 9012},
		{Index: 4, PreviousHash: "block_3_hash_0000", Hash: "block_4_hash_0000", Timestamp: "2024-02-01T16:00:00Z", Validator: "node3", Nonce: 3456},
		{Index: 5, PreviousHash: "block_4_hash_0000", Hash: "block_5_hash_0000", Timestamp: "2024-02-15T11:00:00Z", Validator: "node1", Nonce: 7890},
	}
}

func main() {
	initMockData()

	e := echo.New()

	e.Use(middleware.CORSWithConfig(middleware.CORSConfig{
		AllowOrigins: []string{"*"},
		AllowMethods: []string{echo.GET, echo.POST, echo.PUT, echo.DELETE, echo.OPTIONS},
		AllowHeaders: []string{"*"},
	}))

	e.Use(middleware.Logger())
	e.Use(middleware.Recover())

	e.GET("/", func(c echo.Context) error {
		return c.JSON(http.StatusOK, ApiResponse{
			Code:    200,
			Message: "司法区块链电子证据存证与核验系统 - API网关",
			Data: map[string]string{
				"version": "1.0.0",
				"status":  "running",
			},
		})
	})

	api := e.Group("/api/gateway")

	api.GET("/health", healthCheck)
	api.GET("/dashboard", getDashboard)
	api.GET("/cases", getCases)
	api.GET("/cases/:id", getCase)
	api.GET("/evidences", getEvidences)
	api.GET("/evidences/:id", getEvidence)
	api.POST("/evidences/:id/verify", verifyEvidence)
	api.GET("/blocks", getBlocks)
	api.GET("/blocks/latest", getLatestBlock)
	api.GET("/transactions", getTransactions)
	api.POST("/mine", mineBlock)
	api.GET("/blockchain/stats", getBlockchainStats)

	log.Println("Gateway server starting on :8080")
	e.Logger.Fatal(e.Start(":8080"))
}

func healthCheck(c echo.Context) error {
	return c.JSON(http.StatusOK, ApiResponse{
		Code:    200,
		Message: "ok",
		Data: map[string]interface{}{
			"status":    "healthy",
			"timestamp": time.Now().Format(time.RFC3339),
		},
	})
}

func getDashboard(c echo.Context) error {
	stats := DashboardStats{
		TotalCases:     len(cases),
		TotalEvidences: len(evidences),
		TotalBlocks:    len(blocks),
		TotalTxns:      25,
		OnChainCount:   4,
		VerifiedCount:  3,
		NodeCount:      3,
	}

	return c.JSON(http.StatusOK, ApiResponse{
		Code:    200,
		Message: "success",
		Data:    stats,
	})
}

func getCases(c echo.Context) error {
	caseType := c.QueryParam("case_type")
	status := c.QueryParam("status")
	keyword := c.QueryParam("keyword")

	var filtered []CaseInfo
	for _, c := range cases {
		if caseType != "" && c.CaseType != caseType {
			continue
		}
		if status != "" && c.Status != status {
			continue
		}
		if keyword != "" {
			if !contains(c.CaseNumber, keyword) && !contains(c.CaseName, keyword) &&
				!contains(c.Plaintiff, keyword) && !contains(c.Defendant, keyword) {
				continue
			}
		}
		filtered = append(filtered, c)
	}

	return c.JSON(http.StatusOK, ApiResponse{
		Code:    200,
		Message: "success",
		Data: map[string]interface{}{
			"results": filtered,
			"count":   len(filtered),
		},
	})
}

func getCase(c echo.Context) error {
	id := c.Param("id")
	for _, c := range cases {
		if fmt.Sprintf("%d", c.ID) == id {
			return c.JSON(http.StatusOK, ApiResponse{
				Code:    200,
				Message: "success",
				Data:    c,
			})
		}
	}
	return c.JSON(http.StatusNotFound, ApiResponse{
		Code:    404,
		Message: "case not found",
		Data:    nil,
	})
}

func getEvidences(c echo.Context) error {
	caseID := c.QueryParam("case_id")
	evidenceType := c.QueryParam("evidence_type")
	verifyStatus := c.QueryParam("verify_status")

	var filtered []EvidenceInfo
	for _, e := range evidences {
		if caseID != "" && fmt.Sprintf("%d", e.CaseID) != caseID {
			continue
		}
		if evidenceType != "" && e.EvidenceType != evidenceType {
			continue
		}
		if verifyStatus != "" && e.VerifyStatus != verifyStatus {
			continue
		}
		filtered = append(filtered, e)
	}

	return c.JSON(http.StatusOK, ApiResponse{
		Code:    200,
		Message: "success",
		Data: map[string]interface{}{
			"results": filtered,
			"count":   len(filtered),
		},
	})
}

func getEvidence(c echo.Context) error {
	id := c.Param("id")
	for _, e := range evidences {
		if fmt.Sprintf("%d", e.ID) == id {
			return c.JSON(http.StatusOK, ApiResponse{
				Code:    200,
				Message: "success",
				Data:    e,
			})
		}
	}
	return c.JSON(http.StatusNotFound, ApiResponse{
		Code:    404,
		Message: "evidence not found",
		Data:    nil,
	})
}

func verifyEvidence(c echo.Context) error {
	id := c.Param("id")
	for i, e := range evidences {
		if fmt.Sprintf("%d", e.ID) == id {
			evidences[i].VerifyStatus = "verified"
			return c.JSON(http.StatusOK, ApiResponse{
				Code:    200,
				Message: "evidence verified successfully",
				Data: map[string]interface{}{
					"valid":   true,
					"evidence": evidences[i],
				},
			})
		}
	}
	return c.JSON(http.StatusNotFound, ApiResponse{
		Code:    404,
		Message: "evidence not found",
		Data:    nil,
	})
}

func getBlocks(c echo.Context) error {
	return c.JSON(http.StatusOK, ApiResponse{
		Code:    200,
		Message: "success",
		Data: map[string]interface{}{
			"results": blocks,
			"count":   len(blocks),
		},
	})
}

func getLatestBlock(c echo.Context) error {
	if len(blocks) == 0 {
		return c.JSON(http.StatusNotFound, ApiResponse{
			Code:    404,
			Message: "no blocks found",
			Data:    nil,
		})
	}
	latest := blocks[len(blocks)-1]
	return c.JSON(http.StatusOK, ApiResponse{
		Code:    200,
		Message: "success",
		Data:    latest,
	})
}

func getTransactions(c echo.Context) error {
	transactions := []map[string]interface{}{
		{"id": 1, "tx_id": "tx001", "tx_type": "evidence_upload", "status": "confirmed", "sender": "user1", "timestamp": "2024-01-16T10:00:00Z"},
		{"id": 2, "tx_id": "tx002", "tx_type": "evidence_upload", "status": "confirmed", "sender": "user1", "timestamp": "2024-01-17T11:30:00Z"},
		{"id": 3, "tx_id": "tx003", "tx_type": "document_upload", "status": "confirmed", "sender": "user2", "timestamp": "2024-01-18T09:00:00Z"},
		{"id": 4, "tx_id": "tx004", "tx_type": "evidence_verify", "status": "pending", "sender": "system", "timestamp": "2024-01-20T14:00:00Z"},
		{"id": 5, "tx_id": "tx005", "tx_type": "contract_sign", "status": "confirmed", "sender": "user3", "timestamp": "2024-02-01T10:00:00Z"},
	}

	return c.JSON(http.StatusOK, ApiResponse{
		Code:    200,
		Message: "success",
		Data: map[string]interface{}{
			"results": transactions,
			"count":   len(transactions),
		},
	})
}

func mineBlock(c echo.Context) error {
	newBlock := BlockInfo{
		Index:        len(blocks),
		PreviousHash: blocks[len(blocks)-1].Hash,
		Hash:         fmt.Sprintf("block_%d_hash_0000", len(blocks)),
		Timestamp:    time.Now().Format(time.RFC3339),
		Validator:    "gateway-node",
		Nonce:        len(blocks) * 1234,
	}
	blocks = append(blocks, newBlock)

	return c.JSON(http.StatusOK, ApiResponse{
		Code:    200,
		Message: "block mined successfully",
		Data: map[string]interface{}{
			"block_height": newBlock.Index,
			"block_hash":   newBlock.Hash,
		},
	})
}

func getBlockchainStats(c echo.Context) error {
	return c.JSON(http.StatusOK, ApiResponse{
		Code:    200,
		Message: "success",
		Data: map[string]interface{}{
			"block_count":           len(blocks),
			"transaction_count":     25,
			"pending_tx_count":      2,
			"confirmed_tx_count":    23,
			"node_count":            3,
			"evidence_on_chain":     4,
			"is_valid":              true,
			"avg_txs_per_block":     4.2,
			"last_block_time":       blocks[len(blocks)-1].Timestamp,
		},
	})
}

func contains(s, substr string) bool {
	return len(s) >= len(substr) && searchSubstring(s, substr)
}

func searchSubstring(s, substr string) bool {
	for i := 0; i <= len(s)-len(substr); i++ {
		if s[i:i+len(substr)] == substr {
			return true
		}
	}
	return false
}
