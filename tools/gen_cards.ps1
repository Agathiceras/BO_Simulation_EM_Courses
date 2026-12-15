# Generic card-lesson generator: one lesson-<id>.js per course section of a content .txt (the platform's card markup).
# Each card = a plain-text title line followed by its markup. The course header line ([id]...) and the lesson line (M1L1. ...) are skipped.
# Images used by the cards are copied from the course's "Imagenes" folder to the shared img folder (once per course pair).
# Run:  powershell -File tools\gen_cards.ps1            (all)      powershell -File tools\gen_cards.ps1 2238   (one course)
param([string]$Only = '')
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot                       # ...\BO Copy
$sim  = Split-Path -Parent $root                               # ...\Simulador BO
$utf8 = New-Object System.Text.UTF8Encoding($false)
$imgBase = 'https://mp.kodland.org/task_description_materials/'

# Videos hosted on Google Drive (too heavy for GitHub): file name -> Drive file id. A card that uses one of these gets the Drive
# player (https://drive.google.com/file/d/<id>/preview) and the .mp4 is not copied. List from the user, 2026-12-14, all course folders.
$driveVideos = @{
  # 3D
  '4846c5ac-5e63-4c7c-b0d4-c2e6b40e1bc6.mp4' = '18BthCjqiQ1eVdhI-cGGxowf7NOajeL0c'; 'bfb62f3b-2370-4cd9-92c6-b4774f8133ed.mp4' = '1cp9RnlKkGVujDkWbjQ2xWoJsqCypKFCC'
  # Code & Game lvl 1
  '976c5968-68a4-4d40-96d6-eef1080cfc38.mp4' = '1j2d9qRKMes3ex7JhIGG4Mt3k4m-J_7IG'; '81791fec-20a6-421d-bf85-27394c99b1f7.mp4' = '1TvL__aHHIlrd1S1k6laoY1O_ABJy4dpp'
  # Code & Game lvl 2
  'cf0f3ba7-96bd-4b43-b8a6-afc27c26afed.mp4' = '1V03hT1Hiaxk2PsYb6uLLHo6J8N9bKWry'; 'f3de5335-b15b-413a-b5c6-e5ac1bf55008.mp4' = '1MwmGtJ8Sd3kdxO6GnslzN8WXffz-GxAm'
  # Code & Game lvl 3
  '3883cb23-d527-4386-ba1e-8a13b9555928.mp4' = '1XkEZSsAx2GNINhnvLM8U1tFNuXT3wYOe'; 'd756c550-aa68-4209-b226-c61bc26d6b4b.mp4' = '1O7M1wSpKEHC-us7uN0UoIFo0qjYEqd2v'
  # DC lvl 1
  '693efc59-94ab-494b-9b20-27134996f97b.mp4' = '1Z8MOloNHkMNi7m1kMBq5rTNoaV_BEy96'; '3986cbdc-2873-4de2-93d4-842650157cb5.mp4' = '11FNfT4IjnUits7z3JxSNEnLn9JVWi22r'
  'dfb0b4e0-e665-4116-9528-bd8cdb74c0d0.mp4' = '1HOyNlWWafE-0U2mfiqnqvNIhx7ptgEK7'; 'dfe35fda-a1e1-47e8-9c98-b8c2f34f64c6.mp4' = '1G9-I-wVDVhmduVW0VLcHyj-ToZqCWQrG'
  # DC lvl 2
  '0b54fb5c-ce1e-44f3-91f8-77386a2bd4d3.mp4' = '1VSfGLHkGN3hDY5YyfGGNcuGdkGrne6nC'; '90fbd6ab-9fae-4fa6-8d0c-361f22947765.mp4' = '194HGG7qxbGbAfMXKM0n16oxaVMoL9sEX'
  '676e0947-8214-44d0-aabe-8a5547fda5c7.mp4' = '1Jdd7TH6LDpSuqy29qhew9plbPk5WHMYN'; 'ea8df8b4-aec2-44a5-a3ba-94cefddbc11f.mp4' = '155xtQ2FxfnP52DJYW5Rbn67KY9LCPGOU'
  'f3c30c97-856c-4e00-a2ff-8b54a18cfc74.mp4' = '1oaK9wlKOJc3U5z2kfgUfRuWVTGw5ujSo'
  # Minecraft Beginner
  '6fdc7a52-7c80-4b11-8e49-cce700e81a7f.mp4' = '1Wq2MyTqnmQi6rq3VekHF8odzWcgGpV7L'; '9f9edb00-ae7b-463c-8d50-ab364c26de2d.mp4' = '1V0hJZa6ptmoV_axgwdr25ovENIZQsEBu'
  '4134c93c-273a-4720-b0aa-ed89e77d2090.mp4' = '16hO1j54c37c0ixgEaWTMmSByccBMM-yj'; '685441b3-0bdc-4509-b891-e9521f87ac3f.mp4' = '1aMlMFqpwASVovSZF855tA32m_HJFWYdK'
  'b8ad3cfd-ed41-490a-8233-762f93ef2865.mp4' = '1oTReC-pY03qThRdWCcN0uI6gvGhhFgKf'
  # Minecraft Intermediate
  '1ed9f86a-3bd0-47c6-b547-7ec0df5fc640.mp4' = '1WOvHmY0sphS_QbFuK23ZalEKOAkAKfys'; '578623dc-ab22-43ba-8d91-d2ad66340fe0.mp4' = '1IkYFHs_68GR8jIakzjyBmRLjh-1g8zy-'
}

# BO data per card, from the screenshots in each course folder (Assignments tab): first assignment id (ids are consecutive),
# theory/project flags, max score, date, hw = rows under "Tareas para casa", num = the NÚMERO shown by the BO (when it is not 1..n).
$cg1 = @{ theory = 1,1,1,1,1,0,1,0; project = @(6); max = 10,10,10,10,10,80,10,10; hw = @(8); date = '25/10/2026' }
$cg2 = @{ theory = 1,1,1,1,0,1,1,1,1; project = @(5); max = 0,10,30,30,20,20,10,70,30; hw = @(8, 9); num = 1,2,3,5,6,7,8,3,4 }
# 3D Modelling: data from "3D\Contenido del curso\contenido del curso.txt" (text copy of the BO, no screenshots). The theory/project
# columns came empty in that copy (the BO shows them as icons), so they stay unchecked until a screenshot confirms them.
$d3 = @{ theory = 0,0,0,0,0,0,0,0,0,0,0,0; project = @(); max = 5,5,5,5,5,5,5,105,5,5,50,50; hw = @(11, 12) }
# Vibe Coding: BO data from "Vibe Coding\Courses" (Información de cada curso.txt + screenshots 2-3 and 5-6: theory on 11, 12, 21; project on 20 and the homework).
# The three English courses share one content section; it has no card "What is vibe coding?" (row 13), so that row is kept without content.
$vc = @{ theory = 1,1,0,0,0,0,0,0,0,0,1,0; project = @(10, 12); max = 5,5,10,15,10,10,25,15,10,40,5,100; hw = @(12); date = '10/12/2026'; num = 11,12,13,14,15,16,17,18,19,20,21,1 }
$vcSrc = 'Vibe Coding\Lecciones_1_cursos.txt'; $vcSkip = '^(AI GAME LAB|L\d+\.)'; $vcMiss = @{ 3 = 'What is vibe coding? ' + [char]::ConvertFromUtf32(0x1F4A1) }   # (emoji written as a code point: PowerShell 5 reads this file as ANSI)
$courses = @(
  @{ course = 2328; lesson = 48996; firstId = 236577; src = $vcSrc; start = '^Este contenido'; skip = $vcSkip; missing = $vcMiss; imgs = 'Vibe Coding\imagenes'; out = 'courses/vibe-img/'; d = $vc; dates = @() },
  @{ course = 2329; lesson = 49000; firstId = 236821; src = $vcSrc; start = '^Este contenido'; skip = $vcSkip; missing = $vcMiss; imgs = 'Vibe Coding\imagenes'; out = 'courses/vibe-img/'; d = $vc; dates = @() },
  @{ course = 2323; lesson = 48968; firstId = 236245; src = $vcSrc; start = '^Este contenido'; skip = $vcSkip; missing = $vcMiss; imgs = 'Vibe Coding\imagenes'; out = 'courses/vibe-img/'; d = $vc; dates = @() },
  @{ course = 2330; lesson = 49007; firstId = 236903; src = $vcSrc; start = '^\[2330\]'; skip = $vcSkip; imgs = 'Vibe Coding\imagenes'; out = 'courses/vibe-img/'; d = $vc; dates = @() },
  @{ course = 2331; lesson = 49014; firstId = 236986; src = $vcSrc; start = '^\[2331\]'; skip = $vcSkip; imgs = 'Vibe Coding\imagenes'; out = 'courses/vibe-img/'; d = $vc; dates = @() },
  @{ course = 2216; lesson = 46536; firstId = 219747; src = '3D\[2216]3D Modelling[2026][13-17][90.txt'; start = '^\[2216\]'; imgs = '3D\Imagenes'; out = 'courses/3d-img/'; d = $d3
     dates = '21/10/2026','21/10/2026','21/10/2026','21/10/2026','21/10/2026','21/10/2026','21/10/2026','23/11/2026','21/10/2026','10/11/2026','21/10/2026','21/10/2026' },
  @{ course = 2203; lesson = 46044; firstId = 223009; src = '3D\[2216]3D Modelling[2026][13-17][90.txt'; start = '^\[2203\]'; imgs = '3D\Imagenes'; out = 'courses/3d-img/'; d = $d3
     dates = '26/10/2026','26/10/2026','26/10/2026','26/10/2026','26/10/2026','26/10/2026','26/10/2026','23/11/2026','26/10/2026','10/11/2026','26/10/2026','26/10/2026' },
  @{ course = 2238; lesson = 47269; firstId = 222816; src = 'Code & Game lvl 1\2238&2196\Lesson 1 content ES&PT.txt'; start = '^\[2238\]'; imgs = 'Code & Game lvl 1\Imagenes'; out = 'courses/cg1-img/'; d = $cg1
     dates = @() },
  @{ course = 2196; lesson = 45773; firstId = 222792; src = 'Code & Game lvl 1\2238&2196\Lesson 1 content ES&PT.txt'; start = '^\[2196\]'; imgs = 'Code & Game lvl 1\Imagenes'; out = 'courses/cg1-img/'; d = $cg1
     dates = @() },
  @{ course = 2237; lesson = 47229; firstId = 222824; src = 'Code & Game lvl 2\2237&2197\[2237]Code & Game lvl 2[2026][10-12.txt'; start = '^\[2237\]'; imgs = 'Code & Game lvl 2\Imagenes'; out = 'courses/cg2-img/'; d = $cg2
     dates = '23/11/2026','25/10/2026','25/10/2026','25/10/2026','25/10/2026','25/10/2026','23/11/2026','25/10/2026','25/10/2026' },
  @{ course = 2197; lesson = '2197-L1'; firstId = 222800; src = 'Code & Game lvl 2\2237&2197\[2237]Code & Game lvl 2[2026][10-12.txt'; start = '^\[2197\]'; imgs = 'Code & Game lvl 2\Imagenes'; out = 'courses/cg2-img/'; d = $cg2
     dates = '25/10/2026','23/11/2026','25/10/2026','25/10/2026','25/10/2026','25/10/2026','25/10/2026','25/10/2026','25/10/2026' }
)

foreach ($C in $courses) {
  if ($Only -and "$($C.course)" -ne $Only) { continue }
  $lines = [IO.File]::ReadAllText((Join-Path $sim $C.src), [Text.Encoding]::UTF8) -split "`r?`n"
  $s = -1; for ($i = 0; $i -lt $lines.Count; $i++) { if ($lines[$i] -match $C.start) { $s = $i; break } }
  if ($s -lt 0) { throw "Course $($C.course): section $($C.start) not found" }
  $e = $lines.Count; for ($i = $s + 1; $i -lt $lines.Count; $i++) { if ($lines[$i] -match '^\[\d+\]') { $e = $i; break } }

  $cards = New-Object System.Collections.ArrayList
  $cur = $null; $inPre = $false
  for ($i = $s + 1; $i -lt $e; $i++) {
    $ln = $lines[$i]
    $isTitle = (-not $inPre) -and $ln.Trim() -ne '' -and $ln -notmatch '^\s' -and $ln -notmatch '^<'
    if ($isTitle -and -not $cards.Count -and -not $cur -and ($ln -match '^M\d+L\d+\.' -or ($C.skip -and $ln -match $C.skip))) { continue }   # lesson / module name lines
    if ($isTitle) { $cur = @{ title = $ln.Trim(); body = New-Object System.Collections.ArrayList }; [void]$cards.Add($cur); continue }
    if ($cur) { [void]$cur.body.Add($ln) }
    if ($ln -match '<pre') { $inPre = $true }
    if ($ln -match '</pre>') { $inPre = $false }
  }

  # BO rows whose card is not in the .txt: keep the row (title from the BO data), the card shows "not included in this copy"
  if ($C.missing) { foreach ($k in $C.missing.Keys | Sort-Object) { $cards.Insert($k - 1, @{ title = $C.missing[$k]; body = @(); missing = $true }) } }
  $D = $C.d; $tasks = @(); $n = 0; $used = @{}
  $have = @{}; Get-ChildItem -LiteralPath (Join-Path $sim $C.imgs) | ForEach-Object { $have[$_.Name.ToLower()] = 1 }   # images not in the folder keep their online URL
  foreach ($card in $cards) {
    $n++
    $html = ($card.body -join "`n").Trim()
    $html = [regex]::Replace($html, [regex]::Escape($imgBase) + '([^"\s]+)', { param($m) $f = $m.Groups[1].Value; $x = [IO.Path]::GetExtension($f); $f = $f.Substring(0, $f.Length - $x.Length) + $x.ToLower(); if ($driveVideos[$f]) { return 'https://drive.google.com/file/d/' + $driveVideos[$f] + '/preview' }; $used[$f] = 1; if ($have[$f.ToLower()]) { $C.out + $f } else { $m.Value } })
    $html = $html -replace '<img src="">', ''
    $date = if ($C.dates.Count) { $C.dates[$n - 1] } else { $D.date }
    $t = [ordered]@{ n = $n; id = $C.firstId + $n - 1; title = $card.title; type = 'INTERACTIVE'; format = 'cards'
      theory = [bool]$D.theory[$n - 1]; project = $D.project -contains $n; add = $false; final = $false
      max = $D.max[$n - 1]; date = $date; hw = $D.hw -contains $n }
    if ($D.num) { $t.num = $D.num[$n - 1] }
    if ($card.missing) { $t.missing = $true }
    $t.html = $html
    $tasks += $t
  }
  if ($tasks.Count -ne $D.max.Count) { throw "Course $($C.course): $($tasks.Count) cards but $($D.max.Count) BO rows" }

  # images: copy the ones the cards use
  $dst = Join-Path $root ($C.out -replace '/', '\'); if (-not (Test-Path $dst)) { New-Item -ItemType Directory $dst | Out-Null }
  $miss = @()
  foreach ($f in $used.Keys) {
    $from = Get-ChildItem -LiteralPath (Join-Path $sim $C.imgs) | Where-Object { $_.Name -ieq $f } | Select-Object -First 1
    if ($from) { $to = Join-Path $dst $f; if (-not (Test-Path -LiteralPath $to)) { Copy-Item -LiteralPath $from.FullName -Destination $to } } else { $miss += $f }
  }

  $lid = if ($C.lesson -is [string]) { "'$($C.lesson)'" } else { $C.lesson }
  $json = ConvertTo-Json -InputObject @($tasks) -Depth 5
  $js = "/* Course $($C.course) - Lesson $($C.lesson) - generated from '$(Split-Path $C.src -Leaf)' by tools/gen_cards.ps1; do not edit by hand.`n" +
        "   One task per card, in the platform order. Ids, flags, scores and dates from the BO screenshots; hw:true rows go to 'Tareas para casa'. */`n" +
        "window.BO_LESSON_DATA = window.BO_LESSON_DATA || {};`n" +
        "window.BO_LESSON_DATA[$lid] = { id: $lid, course: $($C.course), cards: true, homework: [], guides: [], inClass: $json };`n"
  $dir = Join-Path $root "courses\$($C.course)"; if (-not (Test-Path $dir)) { New-Item -ItemType Directory $dir | Out-Null }
  [IO.File]::WriteAllText((Join-Path $dir "lesson-$($C.lesson).js"), $js, $utf8)

  "Course $($C.course) lesson $($C.lesson): $($tasks.Count) cards"
  $tasks | ForEach-Object { '  {0,2} {1} {2}{3}' -f $_.n, $_.id, $_.title, $(if ($_.hw) { '  [casa]' } else { '' }) }
  if ($miss) { '  NOT IN FOLDER (online URL kept): ' + ($miss -join ', ') } else { "  all $($used.Count) images present" }
}
