$ErrorActionPreference='Stop'
$root=Split-Path -Parent $MyInvocation.MyCommand.Path
$psql=(Get-Command psql.exe -ErrorAction Stop).Source
$password=Read-Host 'PostgreSQL password for postgres' -AsSecureString
$ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
try {
 $plain=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
 $env:PGPASSWORD=$plain
 & $psql -h 127.0.0.1 -U postgres -d postgres -c 'CREATE DATABASE taskflow;'
 & $psql -h 127.0.0.1 -U postgres -d taskflow -f (Join-Path $root 'server/src/db/schema.sql')
 $encoded=[Uri]::EscapeDataString($plain)
 [IO.File]::WriteAllText((Join-Path $root 'server/.env'),"DATABASE_URL=postgresql://postgres:$encoded@127.0.0.1:5432/taskflow`n",(New-Object System.Text.UTF8Encoding($false)))
} finally {Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue;[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)}
