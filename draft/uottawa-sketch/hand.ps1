# Builds the presenting hand and sleeve as SVG paths for src/sketchUottawa.ts.
# The hand is drawn in its own frame: u runs from the wrist along the fingers,
# v across the palm, thumb side positive. It is then scaled, turned and placed.
param(
  [double]$Wx = 140, [double]$Wy = 402,    # wrist centre, photo pixels
  [double]$Angle = 16,                     # fingers point left, this many degrees up
  [double]$Scale = 1.05,
  [double]$ArmAngle = 68                   # forearm runs down-right at this angle below horizontal
)
$ErrorActionPreference = 'Stop'
$a = $Angle * [math]::PI / 180
$AxU = @(-[math]::Cos($a), -[math]::Sin($a))
$AxV = @(-[math]::Sin($a), [math]::Cos($a))
function P([double]$u, [double]$v) { @(($Wx + $Scale * ($u * $AxU[0] + $v * $AxV[0])), ($Wy + $Scale * ($u * $AxU[1] + $v * $AxV[1]))) }
function F([double[]]$p) { '{0:0.#},{1:0.#}' -f $p[0], $p[1] }
# Smooth path through a list of [u,v] points: each inner point is a control, the curve passes the midpoints.
function Smooth($pts, [switch]$Raw) {
  $q = if ($Raw) { $pts } else { $pts | ForEach-Object { , (P $_[0] $_[1]) } }
  $d = "M$(F $q[0])"
  if ($q.Count -eq 2) { return "$d L$(F $q[1])" }
  for ($i = 1; $i -lt $q.Count - 1; $i++) {
    $end = if ($i -eq $q.Count - 2) { $q[$i + 1] } else { @((($q[$i][0] + $q[$i + 1][0]) / 2), (($q[$i][1] + $q[$i + 1][1]) / 2)) }
    $d += " Q$(F $q[$i]) $(F $end)"
  }
  $d
}
function Emit($weight, $d) { "  ['$weight', '$d']," }

# Outline: pinky-side palm edge, the four fingertips, the index side, then round the thumb.
$outline = @(
  @(0, -11), @(10, -13), @(22, -14.5), @(31, -14), @(41, -13.6), @(50, -12.6), @(55, -11.4), @(56.5, -9.6), @(55, -8.2), @(53, -7.9),
  @(58, -7.4), @(61.5, -6.2), @(62.8, -4.3), @(61.8, -2), @(59.5, -1.3),
  @(63, -0.6), @(65, 1.6), @(64.2, 4.2), @(61, 5.3),
  @(61.5, 6.4), @(61.6, 8.6), @(60, 10.6), @(56, 11.6), @(47, 12), @(39, 12.6), @(35, 13.4),
  @(39, 16), @(44, 19.5), @(48.5, 22.4), @(50.4, 24.6), @(48.6, 26.8), @(44.5, 26.4), @(37, 23.4), @(27, 19.6), @(16, 15.6), @(8, 13.2), @(3, 12)
)
Emit 'line' (Smooth $outline)
# Where the fingers press together, from the tips back to the knuckles.
Emit 'fine' (Smooth @(@(53, -7.9), @(43, -7.8), @(34, -7.6)))
Emit 'fine' (Smooth @(@(59.5, -1.3), @(47, -1.1), @(35, -1)))
Emit 'fine' (Smooth @(@(61, 5.3), @(48, 5.5), @(35, 5.6)))
# Finger joint creases, the palm's main creases, and the thumb's.
Emit 'soft' (Smooth @(@(47, -12.6), @(47.6, -10), @(47, -8.2)))
Emit 'soft' (Smooth @(@(51, -7.4), @(51.8, -4), @(51, -1.6)))
Emit 'soft' (Smooth @(@(52, -0.6), @(52.8, 2.5), @(52, 5)))
Emit 'soft' (Smooth @(@(50, 6), @(50.8, 8.5), @(50, 11.4)))
Emit 'soft' (Smooth @(@(33, -13.6), @(34.5, -4), @(33.5, 6), @(34.5, 12)))
Emit 'soft' (Smooth @(@(25, -13.4), @(23, -6), @(26, 0), @(30, 4.5)))
Emit 'soft' (Smooth @(@(33, 14), @(24, 9), @(17, 3), @(15, -3)))
Emit 'soft' (Smooth @(@(30, 17), @(19, 12.5), @(9, 9), @(3, 6.5)))
Emit 'soft' (Smooth @(@(41.5, 19.8), @(42.6, 22.6), @(41.6, 25.4)))

# Sleeve: cuff round the wrist, then the forearm running out of the frame.
$b = $ArmAngle * [math]::PI / 180
$Dir = @([math]::Cos($b), [math]::Sin($b))
$Perp = @($Dir[1], -$Dir[0])
function S([double]$along, [double]$across) { @(($Wx + $along * $Dir[0] + $across * $Perp[0]), ($Wy + $along * $Dir[1] + $across * $Perp[1])) }
$c1 = S 2 19; $c2 = S 2 -19
Emit 'fine' (Smooth -Raw @($c1, (S -5 0), $c2))
Emit 'line' (Smooth -Raw @($c1, (S 10 21), (S 30 23), (S 60 25), (S 100 26)))
Emit 'line' (Smooth -Raw @($c2, (S 12 -21), (S 32 -23), (S 60 -25), (S 100 -26)))
Emit 'soft' (Smooth -Raw @((S 9 19), (S 4 0), (S 9 -19)))
Emit 'soft' (Smooth -Raw @((S 30 19), (S 40 6), (S 50 -8)))
Emit 'soft' (Smooth -Raw @((S 58 21), (S 70 10)))
"  // arm contour meets the sleeve at $(F $c1)"
