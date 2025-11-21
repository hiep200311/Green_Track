# ==========================================
# Green Track - Quick Start Script (PowerShell)
# ==========================================

param(
    [Parameter(Mandatory=$false)]
    [string]$Command = "help"
)

$ErrorActionPreference = "Stop"

function Write-ColorOutput($ForegroundColor) {
    $fc = $host.UI.RawUI.ForegroundColor
    $host.UI.RawUI.ForegroundColor = $ForegroundColor
    if ($args) {
        Write-Output $args
    }
    $host.UI.RawUI.ForegroundColor = $fc
}

function Show-Help {
    Write-ColorOutput Green "🌱 Green Track - Quick Start Commands"
    Write-Output ""
    Write-Output "Usage: .\start.ps1 <command>"
    Write-Output ""
    Write-Output "Commands:"
    Write-Output "  setup       - Initial setup (install deps, setup DB)"
    Write-Output "  dev         - Start development (API + Admin)"
    Write-Output "  api         - Start API only"
    Write-Output "  admin       - Start Admin Dashboard only"
    Write-Output "  db:up       - Start database (Docker)"
    Write-Output "  db:down     - Stop database"
    Write-Output "  db:reset    - Reset database with seed data"
    Write-Output "  db:studio   - Open Prisma Studio"
    Write-Output "  build       - Build all applications"
    Write-Output "  test        - Run tests"
    Write-Output "  help        - Show this help"
}

function Setup {
    Write-ColorOutput Yellow "📦 Installing dependencies..."
    npm install
    
    Write-ColorOutput Yellow "🐳 Starting database..."
    docker-compose up -d
    
    Write-Output "Waiting for database to be ready..."
    Start-Sleep -Seconds 10
    
    Write-ColorOutput Yellow "🗄️ Setting up database..."
    npm run prisma:generate
    npm run prisma:migrate
    npm run prisma:seed
    
    Write-ColorOutput Green "✅ Setup completed!"
    Write-Output ""
    Write-Output "Next steps:"
    Write-Output "  .\start.ps1 dev    # Start development"
}

function Start-Dev {
    Write-ColorOutput Green "🚀 Starting development servers..."
    Write-Output ""
    Write-Output "API will run at: http://localhost:3000/api/v1"
    Write-Output "Admin will run at: http://localhost:5173"
    Write-Output ""
    
    # Start in parallel
    Start-Job -ScriptBlock { npm run dev:api }
    Start-Sleep -Seconds 2
    npm run dev:admin
}

function Start-API {
    Write-ColorOutput Green "🚀 Starting API server..."
    npm run dev:api
}

function Start-Admin {
    Write-ColorOutput Green "🚀 Starting Admin Dashboard..."
    npm run dev:admin
}

function DB-Up {
    Write-ColorOutput Yellow "🐳 Starting database..."
    docker-compose up -d
    Write-ColorOutput Green "✅ Database started"
}

function DB-Down {
    Write-ColorOutput Yellow "🐳 Stopping database..."
    docker-compose down
    Write-ColorOutput Green "✅ Database stopped"
}

function DB-Reset {
    Write-ColorOutput Yellow "🗄️ Resetting database..."
    npm run prisma:migrate:reset
    Write-ColorOutput Green "✅ Database reset completed"
}

function DB-Studio {
    Write-ColorOutput Green "📊 Opening Prisma Studio..."
    npm run prisma:studio
}

function Build-All {
    Write-ColorOutput Yellow "📦 Building applications..."
    npm run build:affected
    Write-ColorOutput Green "✅ Build completed"
}

function Run-Tests {
    Write-ColorOutput Yellow "🧪 Running tests..."
    npm run test:affected
}

# Execute command
switch ($Command.ToLower()) {
    "setup" { Setup }
    "dev" { Start-Dev }
    "api" { Start-API }
    "admin" { Start-Admin }
    "db:up" { DB-Up }
    "db:down" { DB-Down }
    "db:reset" { DB-Reset }
    "db:studio" { DB-Studio }
    "build" { Build-All }
    "test" { Run-Tests }
    "help" { Show-Help }
    default {
        Write-ColorOutput Red "Unknown command: $Command"
        Write-Output ""
        Show-Help
        exit 1
    }
}
