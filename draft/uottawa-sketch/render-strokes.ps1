# Renders a strokes file in the sketchStrokes.ts format (groups of tone/width/strokes) to a PNG.
param([string]$File, [string]$ViewBox, [string]$Out, [double]$Scale = 3, [string]$Under = '', [string]$UnderBox = '')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$ts = Get-Content $File -Raw
$vb = $ViewBox.Split(' ') | ForEach-Object { [double]$_ }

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

$w = [int]($vb[2] * $Scale); $h = [int]($vb[3] * $Scale)
$bmp = New-Object Drawing.Bitmap $w, $h
$g = [Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'
$g.Clear([Drawing.Color]::FromArgb(253, 252, 249))
if ($Under) {
  $ub = $UnderBox.Split(' ') | ForEach-Object { [double]$_ }
  $img = [Drawing.Image]::FromFile((Resolve-Path $Under).Path)
  $attr = New-Object Drawing.Imaging.ImageAttributes
  $cm = New-Object Drawing.Imaging.ColorMatrix; $cm.Matrix33 = 0.35; $attr.SetColorMatrix($cm)
  $g.DrawImage($img, (New-Object Drawing.Rectangle 0, 0, $w, $h), [single]$ub[0], [single]$ub[1], [single]$ub[2], [single]$ub[3], 'Pixel', $attr)
  $img.Dispose()
}
$g.ScaleTransform([single]$Scale, [single]$Scale)
$g.TranslateTransform([single](-$vb[0]), [single](-$vb[1]))
$groups = [regex]::Matches($ts, "tone: '(ink|soft)',\s*width: ([\d.]+),\s*strokes: \[(.*?)\n\s*\],", 'Singleline')
$n = 0
foreach ($grp in $groups) {
  $ink = $grp.Groups[1].Value -eq 'ink'
  $col = if ($ink) { [Drawing.Color]::FromArgb(255, 28, 26, 23) } else { [Drawing.Color]::FromArgb(140, 98, 92, 82) }
  $pen = New-Object Drawing.Pen $col, ([single]$grp.Groups[2].Value)
  $pen.StartCap = 'Round'; $pen.EndCap = 'Round'; $pen.LineJoin = 'Round'
  foreach ($m in [regex]::Matches($grp.Groups[3].Value, "\['(M[^']+)'")) { $g.DrawPath($pen, (PathOf $m.Groups[1].Value)); $n++ }
}
$bmp.Save($Out); $g.Dispose(); $bmp.Dispose()
"$n strokes -> $Out"
