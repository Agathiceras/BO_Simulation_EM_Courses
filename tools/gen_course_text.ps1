# Builds courses/<id>/course.js from a text copy of the BO course page (header fields + Modules tab), as the user pastes it
# ("contenido de los cursos.txt"). Lessons the copy lists only by number keep that number as title (as the BO shows them).
# Run: powershell -File tools\gen_course_text.ps1 -Src "<file under Simulador BO>" -Course 2199 -Lesson 45924 -Cover assets/img/x.png -Tag fwd -Note "..."
#   -Lesson = id of the lesson that has content (gets file: 'lesson-<id>.js').
param([Parameter(Mandatory)][string]$Src, [Parameter(Mandatory)][int]$Course, [Parameter(Mandatory)][string]$Lesson,
      [string]$Cover = '', [string]$Tag = '', [string]$Note = '')
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot; $sim = Split-Path -Parent $root
$utf8 = New-Object System.Text.UTF8Encoding($false)
$lines = [IO.File]::ReadAllText((Join-Path $sim $Src), [Text.Encoding]::UTF8) -split "`r?`n"

# section of this course: from its "[id]" title line to the next "[digits]" title line
$s = -1; for ($i = 0; $i -lt $lines.Count; $i++) { if ($lines[$i] -match "^\[$Course\]") { $s = $i; break } }
if ($s -lt 0) { throw "Course $Course not found in $Src" }
$e = $lines.Count; for ($i = $s + 1; $i -lt $lines.Count; $i++) { if ($lines[$i] -match '^\[\d+\]') { $e = $i; break } }
# a header line glued to the modules title in the copy ("Certificado internacional: –Módulos") is split in two
$sec = foreach ($x in $lines[$s..($e - 1)]) { if ($x -match '^(.+:.*?)(M[óo]dulos|Modules|Moduli|Modu[łl]y)\s*$') { $Matches[1]; $Matches[2] } else { $x } }
$title = $sec[0].Trim()

# header: "Key: value" lines until the modules header (Módulos / Modules / Moduli / Moduły)
$h = @(); $mi = -1
for ($i = 1; $i -lt $sec.Count; $i++) { if ($sec[$i] -match '^(M[óo]dulos|Modules|Moduli|Modu[łl]y)\s*$') { $mi = $i; break }; $h += $sec[$i] }
if ($mi -lt 0) { throw "Course $Course : no Modules header" }
function Get-Field($n) { $x = $h[$n]; if ($null -eq $x) { return '' }; $p = $x.IndexOf(':'); if ($p -lt 0) { return '' }; return $x.Substring($p + 1).Trim() }
# header order is fixed in the BO: branch, language, type, lessons, modules, group, set, overbooking, cert, intCert
$branch = Get-Field 0; $lang = Get-Field 1; $nLessons = Get-Field 3; $nModules = Get-Field 4; $group = Get-Field 5
$set = Get-Field 6; $cert = Get-Field 8; $intCert = Get-Field 9
$dash = [string][char]0x2013
if (-not $set) { $set = $dash }; if (-not $cert) { $cert = $dash }; if (-not $intCert) { $intCert = $dash }

# tokens of the Modules tab, up to the assignments tables; "DEFAULT_LESSON5385" (type glued to the next module id) is split
$tok = New-Object System.Collections.ArrayList
for ($i = $mi + 1; $i -lt $sec.Count; $i++) {
  $x = $sec[$i].Trim()
  if ($x -match '^(Tareas|Tarefas|In-class|Esercizi|Zadania)') { break }
  if ($x -eq '') { continue }
  if ($x -match '^(DEFAULT_LESSON|FREE)(\d+)$') { [void]$tok.Add($Matches[1]); [void]$tok.Add($Matches[2]); continue }
  [void]$tok.Add($x)
}
$isType = { param($v) $v -eq 'DEFAULT_LESSON' -or $v -eq 'FREE' }
$isHeadEnd = { param($v) $v -match '^(Acciones|A[çc][õo]es|Actions|Azioni|Akcje)$' }
$k = 0; while ($k -lt $tok.Count -and -not (& $isHeadEnd $tok[$k])) { $k++ }; $k++   # skip the modules table header
$mods = @()
while ($k -lt $tok.Count) {
  $m = @{ id = [int]$tok[$k]; title = $tok[$k + 1]; n = [int]$tok[$k + 2]; lessons = @() }; $k += 3
  while ($k -lt $tok.Count -and -not (& $isHeadEnd $tok[$k])) { $k++ }; $k++          # lessons table header
  while ($k -lt $tok.Count -and $tok[$k] -match '^\d+$' -and $tok[$k + 1] -match '^\d+$') {
    $l = @{ id = [int]$tok[$k]; n = [int]$tok[$k + 1]; title = $tok[$k + 2]; topic = '' }; $k += 3
    if (-not (& $isType $tok[$k])) { $l.topic = $tok[$k]; $k++ }
    $l.type = $tok[$k]; $k++
    $m.lessons += $l
  }
  $mods += $m
}

function Q($v) { "'" + ($v -replace '\\', '\\' -replace "'", "\'") + "'" }
$ml = foreach ($m in $mods) {
  $ls = for ($j = 0; $j -lt $m.lessons.Count; $j++) {
    $l = $m.lessons[$j]; $f = if ("$($l.id)" -eq $Lesson) { ", file: 'lesson-$($l.id).js'" } else { '' }
    $end = if ($j -lt $m.lessons.Count - 1) { ',' } else { ' ] }' }
    "      { id: $($l.id), n: $($l.n), title: $(Q $l.title), topic: $(Q $l.topic), type: '$($l.type)'$f }$end"
  }
  "    { id: $($m.id), n: $($m.n), title: $(Q $m.title), lessons: [`n" + ($ls -join "`n")
}
$found = $mods | ForEach-Object { $_.lessons } | Where-Object { "$($_.id)" -eq $Lesson }
if (-not $found) { throw "Lesson $Lesson not in the Modules tab of $Course" }
$ty = "{ en: 'Paid courses', es: 'Cursos de pago', pt: 'Cursos pagos', it: 'Corsi a pagamento', pl: 'P" + [char]0x142 + "atne kursy' }"
$js = "/* Course $Course " + [char]0xB7 + " generated from '$(Split-Path $Src -Leaf)' by tools/gen_course_text.ps1. $Note */`n" +
  "window.BO_COURSE_DATA = window.BO_COURSE_DATA || {};`nwindow.BO_COURSE_DATA[$Course] = {`n  id: $Course,`n  title: $(Q $title),`n  active: true,`n" +
  $(if ($Tag) { "  tag: $(Q $Tag),`n" } else { '' }) + $(if ($Cover) { "  cover: $(Q $Cover),`n" } else { '' }) +
  "  fields: {`n    branch: $(Q $branch), language: $(Q $lang),`n    type: $ty,`n" +
  "    lessons: $nLessons, modules: $nModules, group: $(Q $group), set: $(Q $set), overbooking: false, cert: $(Q $cert), intCert: $(Q $intCert)`n  },`n" +
  "  modules: [`n" + ($ml -join ",`n") + "`n  ]`n};`n"
$dir = Join-Path $root "courses\$Course"; if (-not (Test-Path $dir)) { New-Item -ItemType Directory $dir | Out-Null }
[IO.File]::WriteAllText((Join-Path $dir 'course.js'), $js, $utf8)
"Course $Course : $($mods.Count) modules, $(($mods | ForEach-Object { $_.lessons.Count } | Measure-Object -Sum).Sum) lessons | $branch | $lang | $group"
