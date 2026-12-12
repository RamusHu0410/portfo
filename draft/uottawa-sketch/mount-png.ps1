# Shows public/portrait-uottawa.png the way <Portrait> mounts it: round surface,
# hairline ring at 5%, image inset 12%, dots in the theme's ink colour.
param([int]$Size = 900, [string]$Out = "$PSScriptRoot/preview-stipple.png")
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = (Resolve-Path "$PSScriptRoot/../..").Path
$bmp = New-Object Drawing.Bitmap $Size, $Size
$g = [Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'
$g.Clear([Drawing.Color]::FromArgb(0xf4, 0xf1, 0xea))
$g.FillEllipse((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(0xfd, 0xfc, 0xf9))), 0, 0, $Size, $Size)
$g.DrawEllipse((New-Object Drawing.Pen ([Drawing.Color]::FromArgb(0xd9, 0xd3, 0xc7)), 1.5), [single]($Size * 0.05), [single]($Size * 0.05), [single]($Size * 0.9), [single]($Size * 0.9))
$img = [Drawing.Image]::FromFile("$root/public/portrait-uottawa.png")
# Recolour black to the ink colour #1c1a17.
$cm = New-Object Drawing.Imaging.ColorMatrix
$cm.Matrix00 = 0; $cm.Matrix11 = 0; $cm.Matrix22 = 0
$cm.Matrix40 = 0x1c / 255; $cm.Matrix41 = 0x1a / 255; $cm.Matrix42 = 0x17 / 255
$attr = New-Object Drawing.Imaging.ImageAttributes; $attr.SetColorMatrix($cm)
$inset = [int]($Size * 0.12); $w = $Size - 2 * $inset
$g.DrawImage($img, (New-Object Drawing.Rectangle $inset, $inset, $w, $w), 0, 0, $img.Width, $img.Height, 'Pixel', $attr)
$bmp.Save($Out); $g.Dispose(); $bmp.Dispose(); $img.Dispose()
