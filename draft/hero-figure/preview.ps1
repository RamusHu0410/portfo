# Renders draft/hero-figure/figure.json to PNG the way HeroFigure draws it:
# a base stroke per part, plus two heavier layers over its "press" stretch.
# Keep the numbers below in step with FIGURE_STYLE in src/components/HeroFigure.tsx.
param([double]$Scale = 1.2, [string]$Out = "$PSScriptRoot/figure.png",
  [string]$Crop = '')   # optional "x y w h" in viewBox units, for a close-up
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$data = Get-Content "$PSScriptRoot/figure.json" -Raw | ConvertFrom-Json
$vb = $data.viewBox.Split(' ') | ForEach-Object { [double]$_ }
if ($Crop) { $vb = $Crop.Split(' ') | ForEach-Object { [double]$_ } }
$width = @{ silhouette = 2.1; clothing = 1.45; features = 1.15; detail = 0.85 }
# hair shade: black at 0.2 opacity (alpha 51)
$alpha = @{ silhouette = 1.0; clothing = 0.85; features = 1.0; detail = 0.55 }
$layers = @(@{ scale = 1.2; inset = 0.0 }, @{ scale = 1.4; inset = 0.15 }, @{ scale = 1.6; inset = 0.3 })

function PathOf([string]$d) {
  $p = New-Object Drawing.Drawing2D.GraphicsPath
  $tok = [regex]::Matches($d, '[MLQZ]|-?\d+(\.\d+)?') | ForEach-Object Value
  $i = 0; $cx = 0; $cy = 0
  while ($i -lt $tok.Count) {
    $c = $tok[$i]; $i++
    switch ($c) {
      'M' { $cx = [double]$tok[$i]; $cy = [double]$tok[$i+1]; $i += 2; $p.StartFigure() }
      'L' { $x = [double]$tok[$i]; $y = [double]$tok[$i+1]; $i += 2; $p.AddLine([single]$cx, [single]$cy, [single]$x, [single]$y); $cx = $x; $cy = $y }
      'Q' {
        $qx = [double]$tok[$i]; $qy = [double]$tok[$i+1]; $x = [double]$tok[$i+2]; $y = [double]$tok[$i+3]; $i += 4
        $p.AddBezier([single]$cx, [single]$cy, [single]($cx + 2/3*($qx-$cx)), [single]($cy + 2/3*($qy-$cy)), [single]($x + 2/3*($qx-$x)), [single]($y + 2/3*($qy-$y)), [single]$x, [single]$y); $cx = $x; $cy = $y }
      'Z' { $p.CloseFigure() }
    }
  }
  $p
}

function Pen($w, $a) {
  $pen = New-Object Drawing.Pen ([Drawing.Color]::FromArgb([int](255 * $a), 0, 0, 0)), ([single]$w)
  $pen.StartCap = 'Round'; $pen.EndCap = 'Round'; $pen.LineJoin = 'Round'; $pen
}

$w = [int]($vb[2] * $Scale); $h = [int]($vb[3] * $Scale)
$bmp = New-Object Drawing.Bitmap $w, $h
$g = [Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'
$g.Clear([Drawing.Color]::White)
$g.ScaleTransform([single]$Scale, [single]$Scale)
$g.TranslateTransform([single](-$vb[0]), [single](-$vb[1]))
foreach ($sh in $data.shades) { $g.FillPath((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(51, 0, 0, 0))), (PathOf $sh)) }
foreach ($p in $data.parts) {
  $path = PathOf $p.d
  $g.DrawPath((Pen $width[$p.weight] $alpha[$p.weight]), $path)
  if ($p.press) {
    $flat = $path.Clone(); $flat.Flatten($null, 0.1)
    $pts = $flat.PathPoints
    $c = @(0.0); for ($i = 1; $i -lt $pts.Count; $i++) { $c += $c[$i-1] + [math]::Sqrt([math]::Pow($pts[$i].X - $pts[$i-1].X, 2) + [math]::Pow($pts[$i].Y - $pts[$i-1].Y, 2)) }
    $L = $c[$c.Count - 1]
    foreach ($ly in $layers) {
      $a0 = [double]$p.press[0]; $a1 = [double]$p.press[1]; $span = $a1 - $a0
      $s0 = ($a0 + $span * $ly.inset) * $L; $s1 = ($a1 - $span * $ly.inset) * $L
      $sub = @(); for ($i = 0; $i -lt $pts.Count; $i++) { if ($c[$i] -ge $s0 -and $c[$i] -le $s1) { $sub += $pts[$i] } }
      if ($sub.Count -ge 2) { $g.DrawLines((Pen ($width[$p.weight] * $ly.scale) $alpha[$p.weight]), [Drawing.PointF[]]$sub) }
    }
  }
}
$bmp.Save([IO.Path]::GetFullPath($Out)); $g.Dispose(); $bmp.Dispose()
"$($data.parts.Count) parts -> $Out"
