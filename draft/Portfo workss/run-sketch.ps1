param(
  [string]$Source, [string]$Output,
  [int]$Size = 1100, [int]$Supersample = 3, [double]$Sigma = 5, [double]$K = 1.6,
  [double]$Tau = 0.985, [double]$Phi = 18, [double]$Eps = 0.02, [double]$Cut = 0.5,
  [int]$Despeckle = 400, [int]$Weight = 6
)
$ErrorActionPreference = 'Stop'
if (-not ('Sketch' -as [type])) { Add-Type -Path (Join-Path $PSScriptRoot 'Sketch.cs') -ReferencedAssemblies System.Drawing }
[Sketch]::Run((Resolve-Path $Source).Path, [IO.Path]::GetFullPath($Output), $Size, $Supersample, $Sigma, $K, $Tau, $Phi, $Eps, $Cut, $Despeckle, $Weight)
