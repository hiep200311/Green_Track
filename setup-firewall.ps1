# ========================================
# GreenTrack Firewall Configuration
# ========================================
# Script này cấu hình Windows Firewall để cho phép truy cập từ máy khác
# Cần chạy với quyền Administrator

Write-Host "🔧 Configuring Windows Firewall for GreenTrack..." -ForegroundColor Cyan
Write-Host ""

# Kiểm tra quyền admin
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "❌ ERROR: This script requires Administrator privileges!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please run PowerShell as Administrator and try again:" -ForegroundColor Yellow
    Write-Host "  1. Right-click on PowerShell" -ForegroundColor Yellow
    Write-Host "  2. Select 'Run as Administrator'" -ForegroundColor Yellow
    Write-Host "  3. Navigate to this directory and run: .\setup-firewall.ps1" -ForegroundColor Yellow
    Write-Host ""
    pause
    exit 1
}

# Xóa rules cũ nếu có
Write-Host "🗑️  Removing old firewall rules (if any)..." -ForegroundColor Yellow
netsh advfirewall firewall delete rule name="GreenTrack API" 2>$null
netsh advfirewall firewall delete rule name="GreenTrack Admin" 2>$null
netsh advfirewall firewall delete rule name="GreenTrack User" 2>$null

# Thêm rules mới
Write-Host "➕ Adding new firewall rules..." -ForegroundColor Green

# Rule cho Backend API (port 3000)
netsh advfirewall firewall add rule name="GreenTrack API" dir=in action=allow protocol=TCP localport=3000
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ Port 3000 (Backend API) - ALLOWED" -ForegroundColor Green
} else {
    Write-Host "   ❌ Failed to add rule for port 3000" -ForegroundColor Red
}

# Rule cho Admin Frontend (port 4200)
netsh advfirewall firewall add rule name="GreenTrack Admin" dir=in action=allow protocol=TCP localport=4200
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ Port 4200 (Admin Frontend) - ALLOWED" -ForegroundColor Green
} else {
    Write-Host "   ❌ Failed to add rule for port 4200" -ForegroundColor Red
}

# Rule cho User Frontend (port 4201) - optional
netsh advfirewall firewall add rule name="GreenTrack User" dir=in action=allow protocol=TCP localport=4201
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ Port 4201 (User Frontend) - ALLOWED" -ForegroundColor Green
} else {
    Write-Host "   ❌ Failed to add rule for port 4201" -ForegroundColor Red
}

Write-Host ""
Write-Host "🎉 Firewall configuration completed!" -ForegroundColor Green
Write-Host ""

# Hiển thị địa chỉ IP
Write-Host "📡 Your network information:" -ForegroundColor Cyan
Write-Host ""

$ipAddresses = Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -notlike "*Loopback*" -and $_.IPAddress -notlike "169.254.*" }

foreach ($ip in $ipAddresses) {
    if ($ip.InterfaceAlias -like "*Wi-Fi*" -or $ip.InterfaceAlias -like "*Ethernet*") {
        Write-Host "   Interface: $($ip.InterfaceAlias)" -ForegroundColor Yellow
        Write-Host "   IP Address: $($ip.IPAddress)" -ForegroundColor White
        Write-Host ""
        
        Write-Host "   🌐 Share these URLs with other machines:" -ForegroundColor Cyan
        Write-Host "      Backend API:    http://$($ip.IPAddress):3000/api/v1" -ForegroundColor White
        Write-Host "      Admin Panel:    http://$($ip.IPAddress):4200" -ForegroundColor White
        Write-Host "      User Portal:    http://$($ip.IPAddress):4201" -ForegroundColor White
        Write-Host ""
    }
}

Write-Host "✨ Next steps:" -ForegroundColor Cyan
Write-Host "   1. Make sure your servers are running (npm run dev:api:direct & npm run dev:admin)" -ForegroundColor Yellow
Write-Host "   2. Share the URLs above with other machines on your network" -ForegroundColor Yellow
Write-Host "   3. Other machines can now access your application!" -ForegroundColor Yellow
Write-Host ""

pause
