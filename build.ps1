$ErrorActionPreference = 'Stop'
$plugin = Join-Path $PSScriptRoot 'com.dotnvo.seelen-ui-controls.sdPlugin'
$manifest = Get-Content -LiteralPath (Join-Path $plugin 'manifest.json') -Raw | ConvertFrom-Json

$npm = Get-Command npm.cmd -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
if (!$npm) { throw 'Install Node.js 24 or later with npm before building the plugin.' }
Push-Location -LiteralPath $PSScriptRoot
try {
    & $npm.Source ci --ignore-scripts --no-audit --no-fund | Out-Host
    if ($LASTEXITCODE -ne 0) { throw 'Could not install the locked build dependencies.' }
    foreach ($script in 'typecheck', 'build', 'test') {
        & $npm.Source run $script | Out-Host
        if ($LASTEXITCODE -ne 0) { throw "npm run $script failed." }
    }
} finally {
    Pop-Location
}

$dist = Join-Path $PSScriptRoot 'dist'
$null = New-Item -ItemType Directory -Path $dist -Force
$output = Join-Path $dist "Seelen-UI-Controls-$($manifest.Version).streamDeckPlugin"
$packed = Join-Path $dist "$($manifest.UUID).streamDeckPlugin"
$packer = Join-Path $PSScriptRoot 'node_modules\.bin\streamdeck.cmd'
& $packer pack $plugin --output $dist --force --no-update-check --no-file-list | Out-Host
if ($LASTEXITCODE -ne 0) { throw 'Elgato CLI could not validate and package the plugin.' }
if (!(Test-Path -LiteralPath $packed -PathType Leaf)) { throw 'Elgato CLI did not produce the installer.' }
Move-Item -LiteralPath $packed -Destination $output -Force
Write-Output $output
