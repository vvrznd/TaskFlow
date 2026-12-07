$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$ServerDir = Join-Path $ProjectRoot 'server'
$Schema = Join-Path $ServerDir 'src\db\schema.sql'

Write-Host '=== TaskFlow PostgreSQL setup ===' -ForegroundColor Cyan

if (-not (Test-Path $Schema)) {
    throw 'Cannot find server\src\db\schema.sql.'
}

$psqlCommand = Get-Command psql.exe -ErrorAction SilentlyContinue
$psqlPath = if ($psqlCommand) { $psqlCommand.Source } else { $null }
if (-not $psqlPath) {
    $postgresRoot = Join-Path $env:ProgramFiles 'PostgreSQL'
    if (Test-Path $postgresRoot) {
        $candidate = Get-ChildItem -Path $postgresRoot -Filter psql.exe -Recurse -ErrorAction SilentlyContinue |
            Sort-Object FullName -Descending |
            Select-Object -First 1
        if ($candidate) { $psqlPath = $candidate.FullName }
    }
}
if (-not $psqlPath) {
    throw 'psql.exe was not found. Install PostgreSQL Command Line Tools.'
}

$securePassword = Read-Host 'Enter the PostgreSQL password for user postgres' -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
$password = $null

try {
    $password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
    $env:PGPASSWORD = $password

    & $psqlPath -w -h 127.0.0.1 -p 5432 -U postgres -d postgres -v ON_ERROR_STOP=1 -tAc 'SELECT 1;' | Out-Null
    if ($LASTEXITCODE -ne 0) {
        throw 'PostgreSQL connection failed. Check the service, port 5432 and password.'
    }

    foreach ($database in @('taskflow', 'taskflow_test')) {
        $exists = & $psqlPath -w -h 127.0.0.1 -p 5432 -U postgres -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname = '$database';"
        if ($LASTEXITCODE -ne 0) { throw "Could not check database $database." }

        if (($exists | Out-String).Trim() -ne '1') {
            Write-Host "Creating database $database..." -ForegroundColor Yellow
            & $psqlPath -w -h 127.0.0.1 -p 5432 -U postgres -d postgres -v ON_ERROR_STOP=1 -c "CREATE DATABASE $database;"
            if ($LASTEXITCODE -ne 0) { throw "Could not create database $database." }
        } else {
            Write-Host "Database $database already exists; creation skipped." -ForegroundColor DarkYellow
        }

        Write-Host "Applying schema to $database..." -ForegroundColor Yellow
        & $psqlPath -w -h 127.0.0.1 -p 5432 -U postgres -d $database -v ON_ERROR_STOP=1 -f $Schema
        if ($LASTEXITCODE -ne 0) { throw "Could not apply schema to $database." }
    }

    $secret = ((1..4 | ForEach-Object { [Guid]::NewGuid().ToString('N') }) -join '')
    $escapedPassword = $password.Replace('\', '\\').Replace('"', '\"')
    $envText = @(
        'PORT=3000'
        'DB_HOST=127.0.0.1'
        'DB_PORT=5432'
        'DB_NAME=taskflow'
        'DB_USER=postgres'
        "DB_PASSWORD=`"$escapedPassword`""
        "SESSION_SECRET=$secret"
        'CLIENT_ORIGIN=http://localhost:5173'
        'COOKIE_SECURE=false'
        'NODE_ENV=development'
        ''
    ) -join "`n"
    $envPath = Join-Path $ServerDir '.env'
    [IO.File]::WriteAllText($envPath, $envText, (New-Object System.Text.UTF8Encoding($false)))

    Write-Host ''
    Write-Host 'SUCCESS: taskflow and taskflow_test databases are ready.' -ForegroundColor Green
    Write-Host 'The local server\.env file has been created.' -ForegroundColor Green
    Write-Host 'Keep server\.env private. Never upload it to GitHub.' -ForegroundColor Yellow
}
finally {
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    if ($ptr -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
    }
    $password = $null
}
