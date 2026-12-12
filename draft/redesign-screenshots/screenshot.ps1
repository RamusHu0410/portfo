# Captures every page of the running site at desktop and mobile widths.
#
#   .\screenshot.ps1 -BaseUrl http://localhost:5173 -Label old-design
#
# Writes <Label>_<yyyy-MM-dd_HHmm>\<page>-<width>.png next to this script.
# Uses headless Edge with reduced motion on, so scroll reveals are already
# visible in the capture.
param(
  [Parameter(Mandatory)] [string]$BaseUrl,
  [Parameter(Mandatory)] [string]$Label,
  # Desktop and mobile widths. Refactoring UI audits use 1280 and 375.
  [int[]]$Widths = @(1440, 390),
  [string]$Browser = 'C:\Program Files (x86)\Microsoft\EdgeCore\158.0.4370.61\msedge.exe'
)
$ErrorActionPreference = 'Stop'

$stamp = Get-Date -Format 'yyyy-MM-dd_HHmm'
$outDir = Join-Path $PSScriptRoot "${Label}_$stamp"
New-Item -ItemType Directory -Force $outDir | Out-Null

$pages = [ordered]@{
  'intro'        = '/'
  'music'        = '/music'
  'stem'         = '/stem'
  'achievements' = '/achievements'
  '404'          = '/does-not-exist'
}
$sizes = $Widths | ForEach-Object { @{ W = $_; H = $(if ($_ -ge 768) { 4200 } else { 6400 }) } }

foreach ($name in $pages.Keys) {
  foreach ($s in $sizes) {
    $file = Join-Path $outDir "$name-$($s.W).png"
    $profile = Join-Path $env:TEMP ("shot-" + [guid]::NewGuid().ToString('N'))
    $args = @(
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
      '--force-prefers-reduced-motion', "--user-data-dir=$profile",
      "--window-size=$($s.W),$($s.H)", '--virtual-time-budget=20000',
      "--screenshot=$file", ($BaseUrl.TrimEnd('/') + $pages[$name])
    )
    Start-Process -FilePath $Browser -ArgumentList $args -WindowStyle Hidden | Out-Null
    for ($i = 0; $i -lt 90 -and -not (Test-Path $file); $i++) { Start-Sleep -Seconds 1 }
    Start-Sleep -Seconds 1
    if (Test-Path $file) {
      '{0,-22} {1,9:N0} bytes' -f (Split-Path $file -Leaf), (Get-Item $file).Length
    } else {
      Write-Warning "No screenshot for $name at $($s.W)px"
    }
    Remove-Item -Recurse -Force $profile -ErrorAction SilentlyContinue
  }
}
"Saved to $outDir"
