# Draws the intro stills written by intro-frames.mjs, side by side, to intro-frames.png.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$times = '0.3', '1.4', '2.1', '3.3'
$scale = 0.9
$first = Get-Content "$PSScriptRoot/intro-$($times[0]).json" -Raw | ConvertFrom-Json
$vb = $first.viewBox.Split(' ') | ForEach-Object { [double]$_ }
$fw = [int]($vb[2] * $scale); $fh = [int]($vb[3] * $scale)
$bmp = New-Object Drawing.Bitmap ($fw * $times.Count + 10 * ($times.Count - 1)), $fh
$g = [Drawing.Graphics]::FromImage($bmp); $g.SmoothingMode = 'AntiAlias'; $g.Clear([Drawing.Color]::White)
function PathOf([string]$d) {
  $p = New-Object Drawing.Drawing2D.GraphicsPath
  $tok = [regex]::Matches($d, '[MLQZ]|-?\d+(\.\d+)?') | ForEach-Object Value
  $i = 0; $cx = 0; $cy = 0
  while ($i -lt $tok.Count) {
    $c = $tok[$i]; $i++
    switch ($c) {
      'M' { $cx = [double]$tok[$i]; $cy = [double]$tok[$i+1]; $i += 2; $p.StartFigure() }
      'L' { $x = [double]$tok[$i]; $y = [double]$tok[$i+1]; $i += 2; $p.AddLine([single]$cx, [single]$cy, [single]$x, [single]$y); $cx = $x; $cy = $y }
      'Q' { $qx = [double]$tok[$i]; $qy = [double]$tok[$i+1]; $x = [double]$tok[$i+2]; $y = [double]$tok[$i+3]; $i += 4
        $p.AddBezier([single]$cx, [single]$cy, [single]($cx + 2/3*($qx-$cx)), [single]($cy + 2/3*($qy-$cy)), [single]($x + 2/3*($qx-$x)), [single]($y + 2/3*($qy-$y)), [single]$x, [single]$y); $cx = $x; $cy = $y }
    }
  }
  $p
}
for ($k = 0; $k -lt $times.Count; $k++) {
  $f = Get-Content "$PSScriptRoot/intro-$($times[$k]).json" -Raw | ConvertFrom-Json
  $state = $g.Save()
  $g.TranslateTransform([single]($k * ($fw + 10)), 0)
  $g.ScaleTransform([single]$scale, [single]$scale)
  $g.TranslateTransform([single](-$vb[0]), [single](-$vb[1]))
  $g.DrawRectangle((New-Object Drawing.Pen ([Drawing.Color]::FromArgb(40, 0, 0, 0)), 1), [single]$vb[0], [single]$vb[1], [single]$vb[2], [single]$vb[3])
  foreach ($l in $f.lines) { $pen = New-Object Drawing.Pen ([Drawing.Color]::FromArgb([int](255 * $l[1]), 0, 0, 0)), 1.6; $pen.StartCap = 'Round'; $pen.EndCap = 'Round'; $g.DrawPath($pen, (PathOf $l[0])) }
  foreach ($d in $f.dots) { $b = New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb([int](255 * $d[2]), 0, 0, 0)); $g.FillEllipse($b, [single]($d[0] - 1.25), [single]($d[1] - 1.25), 2.5, 2.5) }
  $g.Restore($state)
  $g.DrawString("t = $($times[$k])s", (New-Object Drawing.Font 'Arial', 10), [Drawing.Brushes]::Gray, [single]($k * ($fw + 10) + 4), 4)
}
$bmp.Save("$PSScriptRoot/intro-frames.png"); $g.Dispose(); $bmp.Dispose()
"saved"
