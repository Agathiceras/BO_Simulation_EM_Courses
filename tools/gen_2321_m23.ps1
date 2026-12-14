# Generates courses/2321/lesson-48895.js (PixelArt Lab L1) and lesson-48898.js (Music Lab L1)
# from "2321 Course\Modulo 2 y 3.txt". Each card (a plain-text title line followed by its markup) becomes one task.
# Run:  powershell -File tools\gen_2321_m23.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot                       # ...\BO Copy
$src  = Join-Path (Split-Path -Parent $root) '2321 Course\Modulo 2 y 3.txt'
$out  = Join-Path $root 'courses\2321'
$utf8 = New-Object System.Text.UTF8Encoding($false)
$lines = [IO.File]::ReadAllText($src, [Text.Encoding]::UTF8) -split "`r?`n"

# lesson titles live in courses/2321/course.js
# Assignment data from the BO (screenshots 74-79): first assignment id (ids are consecutive), and per card:
# theory flag, project flag, additional flag, max score; hw = cards listed under "Tareas para casa". Type INTERACTIVE, date 3/12/2026.
$lessons = @(
  @{ id = 48895; start = '^4\. PixelArt Lab L1'; firstId = 234847
     theory = 1,1,1,1,1,1,0,1,0,1,1,0,1,1,0,1,1,0; project = @(15, 18); add = @()
     max = 5,5,5,5,5,5,10,5,10,5,5,10,5,5,20,5,5,20; hw = @(18) },
  @{ id = 48898; start = '^7\. Music Lab L1'; firstId = 234902
     theory = 1,0,1,1,1,1,0,0,1,1,1,1,0,1,0,1,1,0,1,1,1,0; project = @(18, 22); add = @(16)
     max = 5,10,5,5,5,5,10,10,5,5,5,5,10,5,10,5,5,20,5,5,5,20; hw = @(21, 22) }
)

function Find-Line($re, $from) { for ($i = $from; $i -lt $lines.Count; $i++) { if ($lines[$i] -match $re) { return $i } } return -1 }

$imgBase = 'https://mp.kodland.org/task_description_materials/'
foreach ($L in $lessons) {
  $s = Find-Line $L.start 0
  $e = $lines.Count
  foreach ($o in $lessons) { if ($o.id -ne $L.id) { $j = Find-Line $o.start 0; if ($j -gt $s -and $j -lt $e) { $e = $j } } }
  $m3 = Find-Line '^Modulo 3' 0; if ($m3 -gt $s -and $m3 -lt $e) { $e = $m3 }

  $cards = New-Object System.Collections.ArrayList
  $cur = $null; $inPre = $false
  for ($i = $s + 1; $i -lt $e; $i++) {
    $ln = $lines[$i]
    $isTitle = (-not $inPre) -and $ln.Trim() -ne '' -and $ln -notmatch '^\s' -and $ln -notmatch '^<'
    if ($isTitle) { $cur = @{ title = $ln.Trim(); body = New-Object System.Collections.ArrayList }; [void]$cards.Add($cur); continue }
    if ($cur) { [void]$cur.body.Add($ln) }
    if ($ln -match '<pre') { $inPre = $true }
    if ($ln -match '</pre>') { $inPre = $false }
  }

  $tasks = @(); $n = 0
  foreach ($c in $cards) {
    $n++
    $html = ($c.body -join "`n").Trim()
    $html = [regex]::Replace($html, [regex]::Escape($imgBase) + '([^"\s]+)', { param($m) $f = $m.Groups[1].Value; $x = [IO.Path]::GetExtension($f); 'courses/2321/img/' + $f.Substring(0, $f.Length - $x.Length) + $x.ToLower() })
    $html = $html -replace '<img src="">', ''
    $tasks += [ordered]@{ n = $n; id = $L.firstId + $n - 1; title = $c.title; type = 'INTERACTIVE'; format = 'cards'
      theory = [bool]$L.theory[$n - 1]; project = $L.project -contains $n; add = $L.add -contains $n; final = $false
      max = $L.max[$n - 1]; date = '3/12/2026'; hw = $L.hw -contains $n; html = $html }
  }
  if ($tasks.Count -ne $L.max.Count) { throw "Lesson $($L.id): $($tasks.Count) cards but $($L.max.Count) BO rows" }
  $json = ConvertTo-Json -InputObject @($tasks) -Depth 5
  $js = "/* Course 2321 - Lesson $($L.id) - generated from 'Modulo 2 y 3.txt' by tools/gen_2321_m23.ps1; do not edit by hand.`n" +
        "   One task per card, in the platform order. Ids, flags, scores and dates from the BO (screenshots 74-79); hw:true rows go to 'Tareas para casa'. */`n" +
        "window.BO_LESSON_DATA = window.BO_LESSON_DATA || {};`n" +
        "window.BO_LESSON_DATA[$($L.id)] = { id: $($L.id), course: 2321, cards: true, homework: [], guides: [], inClass: $json };`n"
  [IO.File]::WriteAllText((Join-Path $out "lesson-$($L.id).js"), $js, $utf8)

  # report: cards and missing images
  "Lesson $($L.id): $($tasks.Count) cards"
  $tasks | ForEach-Object { '  {0,2} {1}' -f $_.n, $_.title }
  $miss = [regex]::Matches(($tasks | ForEach-Object { $_.html }) -join "`n", 'courses/2321/img/([^"\s]+)') | ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique | Where-Object { -not (Test-Path (Join-Path $out ('img\' + $_))) }
  if ($miss) { '  MISSING: ' + ($miss -join ', ') } else { '  all images present' }
}
