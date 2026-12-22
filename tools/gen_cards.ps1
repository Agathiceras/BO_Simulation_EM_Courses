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
$dash = [string][char]0x2014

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
# The three English courses share one content section; it has no card "What is vibe coding?" (row 13): that card came separately (EN_card3_What_is_vibe_coding.html) and is inserted at position 3 (extra).
$vc = @{ theory = 1,1,0,0,0,0,0,0,0,0,1,0; project = @(10, 12); max = 5,5,10,15,10,10,25,15,10,40,5,100; hw = @(12); date = '10/12/2026'; num = 11,12,13,14,15,16,17,18,19,20,21,1 }
$vcSrc = 'Vibe Coding\Lecciones_1_cursos.txt'; $vcSkip = '^(AI GAME LAB|L\d+\.)'; $vcExtra = @{ 3 = @{ title = 'What is vibe coding? ' + [char]::ConvertFromUtf32(0x1F4A1); src = 'Vibe Coding\EN_card3_What_is_vibe_coding.html' } }   # (emoji written as a code point: PowerShell 5 reads this file as ANSI)
# Sound Design (English x3: ENG 2343, USA 2344, APAC 2325): one shared section in "sound design\Courses\ENG [2343]...txt" (ends at the Italian one).
# 2325: everything from screenshots 5-9. 2343: ids, scores and dates from "[2343]...6.txt" (text copy; theory/project came empty, the flags
# are taken from 2325, same content). 2344: no BO data at all (no screenshot, no text copy): ids are shown as a dash (firstId = $null).
$sd = @{ theory = 1,1,1,0,0,0,0,0,0,0,0,1,0; project = @(11, 13); max = 5,5,5,10,10,15,10,20,10,15,40,5,100; hw = @(13); date = '17/12/2026'; num = 1,4,6,7,8,10,12,13,14,15,17,19,1 }
$sdSrc = 'sound design\Courses\ENG [2343]' + [char]::ConvertFromUtf32(0x1F3B6) + ' Sound Design[2026][8-1.txt'; $sdSkip = '^(USA|APAC):|^L\d+\.'
# Pixel Art (English x3: ENG 2350, USA 2351, APAC 2326): "Pixel art\[2350]...txt" = course headers + one Modules block + the L1 cards.
# No Assignments tab anywhere: ids, numbers, scores and dates show a dash (unknown = $true); the last card (Homework) is the homework row.
# 2350 module/lesson ids from screenshot "Captura de pantalla 2026-12-21 095432.png"; the Modules block in the .txt (6066, 48982-48987) is taken as 2326.
$pa = @{ unknown = $true; hw = @(11); count = 11 }
$paSrc = 'Pixel art\[2350]' + [char]::ConvertFromUtf32(0x1F9B9) + [char]0x200D + [char]0x2640 + [char]0xFE0F + ' Pixel Art[2026][8-17][6.txt'
# Digital Creativity lvl 1 (2199 es / 2200 pt) and lvl 2 (2208 es / 2202 pt): BO data from "DC lvl N\Contenido del curso\contenido de los cursos.txt"
# (text copy: theory/project came empty and stay unchecked). Ids are not consecutive in 2199 and 2208, so they are listed (ids).
$dc1 = @{ theory = 0,0,0,0,0,0,0,0,0; project = @(); max = 5,10,10,5,5,90,10,10,100; hw = @(9); num = 2,3,4,5,6,7,8,9,1 }
$dc2 = @{ theory = 0,0,0,0,0,0,0,0; project = @(); max = 5,10,5,10,105,10,5,100; hw = @(8) }
$dc1Src = 'DC lvl 1\[2199]Creatividad Digital lvl 1[202.txt'; $dc2Src = 'DC lvl 2\[2208]Creatividad Digital lvl 2[202.txt'
# Code & Game lvl 3 (2236 es / 2198 pt): "Code & Game lvl 3\contenido del curso" (text copy + screenshots 1-2: theory on the 6 in-class rows, project on 4).
$cg3 = @{ theory = 1,1,1,1,1,1,0; project = @(4); max = 10,10,15,90,15,10,100; hw = @(7) }
$cg3Src = 'Code & Game lvl 3\Lecciones_1_cursos.txt'
$courses = @(
  @{ course = 2236; lesson = 47188; firstId = 222833; src = $cg3Src; start = '^\[2236\]'; skip = '^M\d+L\d+'; imgs = 'Code & Game lvl 3\imagenes'; out = 'courses/cg3-img/'; d = $cg3
     dates = '26/10/2026','26/10/2026','26/10/2026','28/10/2026','26/10/2026','26/10/2026','26/10/2026' },
  @{ course = 2198; lesson = 45852; firstId = 222809; src = $cg3Src; start = '^\[2198\]'; skip = '^M\d+L\d+'; imgs = 'Code & Game lvl 3\imagenes'; out = 'courses/cg3-img/'; d = $cg3
     dates = '25/10/2026','25/10/2026','25/10/2026','28/10/2026','25/10/2026','25/10/2026','25/10/2026' },
  @{ course = 2199; lesson = 45924; ids = 219658,219660,219661,219662,219663,219664,219665,219666,219667; src = $dc1Src; start = '^\[2199\]'; skip = '^(Lecci|M\d+L\d+)'; imgs = 'DC lvl 1\imagenes'; out = 'courses/dc1-img/'; d = $dc1
     dates = '26/10/2026','23/11/2026','26/10/2026','26/10/2026','26/10/2026','23/11/2026','23/11/2026','23/11/2026',$dash },
  @{ course = 2200; lesson = 45964; firstId = 222600; src = $dc1Src; start = '^\[2200\]'; skip = '^(Lecci|M\d+L\d+)'; imgs = 'DC lvl 1\imagenes'; out = 'courses/dc1-img/'; d = $dc1
     dates = '24/10/2026','24/10/2026','24/10/2026','24/10/2026','24/10/2026','24/10/2026','24/10/2026','24/10/2026','24/11/2026' },
  @{ course = 2208; lesson = 46332; ids = 219591,219593,219594,219595,219597,219598,219599,219600; src = $dc2Src; start = '^\[2208\]'; imgs = 'DC lvl 2\imagenes'; out = 'courses/dc2-img/'; d = $dc2
     dates = '5/11/2026','23/11/2026','5/11/2026','5/11/2026','5/11/2026','5/11/2026','5/11/2026','5/11/2026' },
  @{ course = 2202; lesson = 46004; firstId = 221775; src = $dc2Src; start = '^\[2202\]'; imgs = 'DC lvl 2\imagenes'; out = 'courses/dc2-img/'; d = $dc2
     dates = '5/11/2026','5/11/2026','5/11/2026','5/11/2026','5/11/2026','5/11/2026','5/11/2026','5/11/2026' },  @{ course = 2350; lesson = 49397; firstId = $null; src = $paSrc; start = '^FREE$'; skip = '^L\d+\.'; imgs = 'Pixel art\images'; out = 'courses/pixel-img/'; d = $pa; dates = @() },
  @{ course = 2351; lesson = '2351-L1'; firstId = $null; src = $paSrc; start = '^FREE$'; skip = '^L\d+\.'; imgs = 'Pixel art\images'; out = 'courses/pixel-img/'; d = $pa; dates = @() },
  @{ course = 2326; lesson = 48982; firstId = $null; src = $paSrc; start = '^FREE$'; skip = '^L\d+\.'; imgs = 'Pixel art\images'; out = 'courses/pixel-img/'; d = $pa; dates = @() },
  @{ course = 2343; lesson = 49362; firstId = 239852; src = $sdSrc; start = '^ENG:'; end = '^ITaly:'; skip = $sdSkip; imgs = 'sound design\Imagenes'; out = 'courses/sound-img/'; d = $sd; dates = @() },
  @{ course = 2344; lesson = '2344-L1'; firstId = $null; src = $sdSrc; start = '^ENG:'; end = '^ITaly:'; skip = $sdSkip; imgs = 'sound design\Imagenes'; out = 'courses/sound-img/'; d = $sd; dates = @() },
  @{ course = 2325; lesson = 48977; firstId = 236331; src = $sdSrc; start = '^ENG:'; end = '^ITaly:'; skip = $sdSkip; imgs = 'sound design\Imagenes'; out = 'courses/sound-img/'; d = $sd
     dates = '10/12/2026','10/12/2026','10/12/2026','10/12/2026','17/12/2026','10/12/2026','10/12/2026','10/12/2026','10/12/2026','10/12/2026','17/12/2026','10/12/2026','10/12/2026' },
  @{ course = 2328; lesson = 48996; firstId = 236577; src = $vcSrc; start = '^Este contenido'; skip = $vcSkip; extra = $vcExtra; imgs = 'Vibe Coding\imagenes'; out = 'courses/vibe-img/'; d = $vc; dates = @() },
  @{ course = 2329; lesson = 49000; firstId = 236821; src = $vcSrc; start = '^Este contenido'; skip = $vcSkip; extra = $vcExtra; imgs = 'Vibe Coding\imagenes'; out = 'courses/vibe-img/'; d = $vc; dates = @() },
  @{ course = 2323; lesson = 48968; firstId = 236245; src = $vcSrc; start = '^Este contenido'; skip = $vcSkip; extra = $vcExtra; imgs = 'Vibe Coding\imagenes'; out = 'courses/vibe-img/'; d = $vc; dates = @() },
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
  $endRx = if ($C.end) { $C.end } else { '^\[\d+\]' }
  $e = $lines.Count; for ($i = $s + 1; $i -lt $lines.Count; $i++) { if ($lines[$i] -match $endRx) { $e = $i; break } }

  $cards = New-Object System.Collections.ArrayList
  $cur = $null; $inPre = $false; $inTag = $false
  for ($i = $s + 1; $i -lt $e; $i++) {
    $ln = $lines[$i]
    $isTitle = (-not $inPre) -and (-not $inTag) -and $ln.Trim() -ne '' -and $ln -notmatch '^\s' -and $ln -notmatch '^<'
    if ($isTitle -and -not $cards.Count -and -not $cur -and ($ln -match '^M\d+L\d+\.' -or ($C.skip -and $ln -match $C.skip))) { continue }   # lesson / module name lines
    if ($isTitle) { $cur = @{ title = $ln.Trim(); body = New-Object System.Collections.ArrayList }; [void]$cards.Add($cur); continue }
    if ($cur) { [void]$cur.body.Add($ln) }
    if ($ln -match '<pre') { $inPre = $true }
    if ($ln -match '</pre>') { $inPre = $false }
    # a tag whose attributes go on over several lines (essay placeholder="...") : its lines are not card titles
    if ($inTag) { if ($ln -match '>') { $inTag = $false } } elseif ($ln -match '<[a-z][^>]*$') { $inTag = $true }
  }

  # BO rows whose card is not in the .txt: keep the row (title from the BO data), the card shows "not included in this copy"
  if ($C.missing) { foreach ($k in $C.missing.Keys | Sort-Object) { $cards.Insert($k - 1, @{ title = $C.missing[$k]; body = @(); missing = $true }) } }
  # cards sent separately (own .html file next to the .txt): inserted at their BO position
  if ($C.extra) { foreach ($k in $C.extra.Keys | Sort-Object) { $x = $C.extra[$k]; $cards.Insert($k - 1, @{ title = $x.title; body = @([IO.File]::ReadAllText((Join-Path $sim $x.src), [Text.Encoding]::UTF8)) }) } }
  # a card repeated word for word right after itself (copy-paste in the .txt) is kept once
  for ($k = $cards.Count - 1; $k -gt 0; $k--) { if ($cards[$k].title -eq $cards[$k - 1].title -and (($cards[$k].body -join "`n").Trim() -eq ($cards[$k - 1].body -join "`n").Trim())) { "  duplicate card dropped: $($cards[$k].title)"; $cards.RemoveAt($k) } }
  $D = $C.d; $tasks = @(); $n = 0; $used = @{}
  $have = @{}; Get-ChildItem -LiteralPath (Join-Path $sim $C.imgs) | ForEach-Object { $have[$_.Name.ToLower()] = 1 }   # images not in the folder keep their online URL
  foreach ($card in $cards) {
    $n++
    $html = ($card.body -join "`n").Trim()
    $html = [regex]::Replace($html, [regex]::Escape($imgBase) + '([^"\s]+)', { param($m) $f = $m.Groups[1].Value; $x = [IO.Path]::GetExtension($f); $f = $f.Substring(0, $f.Length - $x.Length) + $x.ToLower(); if ($driveVideos[$f]) { return 'https://drive.google.com/file/d/' + $driveVideos[$f] + '/preview' }; $used[$f] = 1; if ($have[$f.ToLower()]) { $C.out + $f } else { $m.Value } })
    $html = $html -replace '<img src="">', ''
    $date = if ($C.dates.Count) { $C.dates[$n - 1] } else { $D.date }
    $tid = if ($C.ids) { $C.ids[$n - 1] } elseif ($null -eq $C.firstId) { "$($C.course)-$n" } else { $C.firstId + $n - 1 }   # no BO id known: internal key, BO shows a dash
    $t = [ordered]@{ n = $n; id = $tid; title = $card.title; type = 'INTERACTIVE'; format = 'cards'
      theory = [bool]($D.theory -and $D.theory[$n - 1]); project = [bool]($D.project -contains $n); add = $false; final = $false
      max = $(if ($D.unknown) { $dash } else { $D.max[$n - 1] }); date = $(if ($D.unknown) { $dash } else { $date }); hw = $D.hw -contains $n }
    if ($D.num) { $t.num = $D.num[$n - 1] } elseif ($D.unknown) { $t.num = $dash }   # unknown: the BO numbering is not in any screenshot
    if ($null -eq $C.firstId -and -not $C.ids) { $t.shownId = [string][char]0x2014 }
    if ($card.missing) { $t.missing = $true }
    $t.html = $html
    $tasks += $t
  }
  $rows = if ($D.unknown) { $D.count } else { $D.max.Count }
  if ($tasks.Count -ne $rows) { throw "Course $($C.course): $($tasks.Count) cards but $rows BO rows" }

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
