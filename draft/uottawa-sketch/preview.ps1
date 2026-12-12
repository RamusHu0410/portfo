# Renders the strokes in src/sketchUottawa.ts, alone and over the photo, to check the tracing.
param([double]$Scale = 3)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Resolve-Path "$PSScriptRoot/../.."
$ts = Get-Content "$root/src/sketchUottawa.ts" -Raw
$strokes = [regex]::Matches($ts, "\['(line|fine|soft)', '([^']+)'\]") | ForEach-Object { , @($_.Groups[1].Value, $_.Groups[2].Value) }
$vb = [regex]::Match($ts, "viewBox: '([\d. ]+)'").Groups[1].Value.Split(' ') | ForEach-Object { [double]$_ }

function PathOf([string]$d) {
  $p = New-Object Drawing.Drawing2D.GraphicsPath
  $tok = [regex]::Matches($d, '[MLQZ]|-?\d+(\.\d+)?') | ForEach-Object Value
  $i = 0; $cx = 0; $cy = 0; $sx = 0; $sy = 0
  while ($i -lt $tok.Count) {
    $c = $tok[$i]; $i++
    switch ($c) {
      'M' { $cx = [double]$tok[$i]; $cy = [double]$tok[$i+1]; $i += 2; $sx = $cx; $sy = $cy; $p.StartFigure() }
      'L' { $x = [double]$tok[$i]; $y = [double]$tok[$i+1]; $i += 2; $p.AddLine([single]$cx, [single]$cy, [single]$x, [single]$y); $cx = $x; $cy = $y }
      'Q' {
        $qx = [double]$tok[$i]; $qy = [double]$tok[$i+1]; $x = [double]$tok[$i+2]; $y = [double]$tok[$i+3]; $i += 4
        $c1x = $cx + 2/3*($qx-$cx); $c1y = $cy + 2/3*($qy-$cy); $c2x = $x + 2/3*($qx-$x); $c2y = $y + 2/3*($qy-$y)
        $p.AddBezier([single]$cx,[single]$cy,[single]$c1x,[single]$c1y,[single]$c2x,[single]$c2y,[single]$x,[single]$y); $cx = $x; $cy = $y }
      'Z' { $p.CloseFigure(); $cx = $sx; $cy = $sy }
    }
  }
  $p
}

function Render([string]$out, [bool]$overlay) {
  $w = [int]($vb[2] * $Scale); $h = [int]($vb[3] * $Scale)
  $bmp = New-Object Drawing.Bitmap $w, $h
  $g = [Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $g.Clear([Drawing.Color]::FromArgb(240, 233, 216))
  if ($overlay) {
    $img = [Drawing.Image]::FromFile("$root/Assets/Uottawapic.png")
    $attr = New-Object Drawing.Imaging.ImageAttributes
    $cm = New-Object Drawing.Imaging.ColorMatrix; $cm.Matrix33 = 0.45; $attr.SetColorMatrix($cm)
    $g.DrawImage($img, (New-Object Drawing.Rectangle 0, 0, $w, $h), [single]$vb[0], [single]$vb[1], [single]$vb[2], [single]$vb[3], 'Pixel', $attr)
    $img.Dispose()
  }
  $g.ScaleTransform([single]$Scale, [single]$Scale)
  $g.TranslateTransform([single](-$vb[0]), [single](-$vb[1]))
  foreach ($s in $strokes) {
    $ink = $s[0] -ne 'soft'
    $col = if ($ink) { [Drawing.Color]::FromArgb(255, 52, 40, 28) } else { [Drawing.Color]::FromArgb(140, 52, 40, 28) }
    $pen = New-Object Drawing.Pen $col, ([single]@{ line = 1.3; fine = 0.9; soft = 0.6 }[$s[0]])
    $pen.StartCap = 'Round'; $pen.EndCap = 'Round'; $pen.LineJoin = 'Round'
    $g.DrawPath($pen, (PathOf $s[1]))
  }
  $bmp.Save($out); $g.Dispose(); $bmp.Dispose()
}
Render "$PSScriptRoot/preview-clean.png" $false
Render "$PSScriptRoot/preview-overlay.png" $true
"$($strokes.Count) strokes"
