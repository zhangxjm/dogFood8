package cmd

import (
	"fmt"
	"os"

	"github.com/spf13/cobra"
)

var rootCmd = &cobra.Command{
	Use:   "digital-twin",
	Short: "Industrial Digital Twin CNC Machine Operation & Maintenance System",
	Long:  "Industrial Digital Twin CNC Machine Tool Operation & Maintenance System - Real-time monitoring, predictive maintenance, process optimization, and fault diagnosis",
}

func Execute() {
	if err := rootCmd.Execute(); err != nil {
		fmt.Println(err)
		os.Exit(1)
	}
}
