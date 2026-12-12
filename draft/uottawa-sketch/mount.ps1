# Puts preview-clean.png inside a mock of the round mount, with the bottom fade, to check the composition.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$S = 640
$bmp = New-Object Drawing.Bitmap $S, $S
$g = [Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'
$g.Clear([Drawing.Color]::FromArgb(240, 233, 216))
$g.FillEllipse((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(250, 246, 236))), 0, 0, $S, $S)
$ringPen = New-Object Drawing.Pen ([Drawing.Color]::FromArgb(205, 195, 175)), 1.5
$g.DrawEllipse($ringPen, [single]($S * 0.05), [single]($S * 0.05), [single]($S * 0.9), [single]($S * 0.9))

$src = [Drawing.Bitmap]::FromFile("$PSScriptRoot/preview-clean.png")
$inner = [int]($S * 0.8)
$h = [int]($inner * $src.Height / $src.Width)
$tmp = New-Object Drawing.Bitmap $inner, $h
$tg = [Drawing.Graphics]::FromImage($tmp)
$tg.InterpolationMode = 'HighQualityBicubic'
$tg.DrawImage($src, 0, 0, $inner, $h)
$tg.Dispose()
for ($y = 0; $y -lt $h; $y++) {
  $p = $y / $h
  $fade = 1.0
  if ($p -gt 0.98) { $fade = 0.0 } elseif ($p -gt 0.84) { $fade = 1 - ($p - 0.84) / 0.14 }
  for ($x = 0; $x -lt $inner; $x++) {
    $c = $tmp.GetPixel($x, $y)
    $ink = [math]::Min(1.0, [math]::Max(0, 240 - $c.R) / 188.0)
    $alpha = [int](255 * $ink * $fade)
    $tmp.SetPixel($x, $y, [Drawing.Color]::FromArgb($alpha, 52, 40, 28))
  }
}
$top = [int]($S * 0.1 + ($inner - $h) / 2)
$g.DrawImage($tmp, [int]($S * 0.1), $top)
$bmp.Save("$PSScriptRoot/preview-mount.png")
$g.Dispose(); $bmp.Dispose(); $src.Dispose(); $tmp.Dispose()
