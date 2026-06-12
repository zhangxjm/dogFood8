@echo off
echo Stopping all SCF services...
taskkill /FI "WINDOWTITLE eq SCF-Eureka*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq SCF-Gateway*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq SCF-CoreEnterprise*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq SCF-Distributor*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq SCF-Logistics*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq SCF-RiskControl*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq SCF-AssetConfirmation*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq SCF-CanalSync*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq SCF-Frontend*" /F >nul 2>&1
echo All SCF services stopped.
pause
