param(
  [string]$Src = "C:\Users\USER\Documents\Test_GD\Simulador BO\2321 Course",
  [string]$Out = "C:\Users\USER\Documents\Test_GD\Simulador BO\BO Copy"
)
$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding($false)
$L = [IO.File]::ReadAllLines("$Src\Leccion1_HTML_compilado.txt", [Text.Encoding]::UTF8)

# ---------- images ----------
$imgOut = "$Out\courses\2321\img"
New-Item -ItemType Directory -Force $imgOut | Out-Null
Get-ChildItem "$Src\Imagenes 2321" | Where-Object { $_.Name -notmatch '^\d+\.png$' } | ForEach-Object {
  Copy-Item $_.FullName "$imgOut\$($_.Name)" -Force
}
$localImgs = @(Get-ChildItem $imgOut | ForEach-Object { $_.Name })

function Fix-Html([string]$h) {
  $h = [regex]::Replace($h, 'https://mp\.kodland\.org/task_description_materials/([\w-]+\.(png|jpg|jpeg|gif|webp))', {
      param($m) if ($localImgs -contains $m.Groups[1].Value) { 'courses/2321/img/' + $m.Groups[1].Value } else { $m.Value } })
  $h = [regex]::Replace($h, 'https://[^"]*?/quiz_assets/([\w-]+\.(png|jpg|jpeg))', {
      param($m) if ($localImgs -contains $m.Groups[1].Value) { 'courses/2321/img/' + $m.Groups[1].Value } else { $m.Value } })
  $h = $h -replace '<svg/>', ''
  return $h
}

# ---------- sections ----------
$starts = @()
for ($i = 0; $i -lt $L.Length; $i++) { if ($L[$i] -match '^===== (TAREA \d+|CSS GLOBAL)') { $starts += $i } }
$tasks = @()
for ($s = 0; $s -lt $starts.Count; $s++) {
  $a = $starts[$s]; if ($L[$a] -match 'CSS GLOBAL') { break }
  $b = if ($s + 1 -lt $starts.Count) { $starts[$s + 1] } else { $L.Length }
  $m = [regex]::Match($L[$a], 'TAREA (\d+) \S+ (.+?) \S+ /es/task/(\d+)/')
  $t = [ordered]@{ n = [int]$m.Groups[1].Value; title = $m.Groups[2].Value; id = [int]$m.Groups[3].Value }
  $mode = ''; $html = New-Object System.Collections.Generic.List[string]; $chat = New-Object System.Collections.Generic.List[string]
  $quizQ = New-Object System.Collections.Generic.List[string]; $quizStart = ''
  for ($i = $a + 1; $i -lt $b; $i++) {
    $line = $L[$i]
    if ($line -eq '[HTML]') { $mode = 'html'; continue }
    if ($line -eq '[PANEL DE CHAT lateral]') { $mode = 'chat'; continue }
    if ($line -eq '[iframes incrustados]') { $mode = 'iframes'; continue }
    if ($line.StartsWith('[HTML de cada pregunta')) { $mode = 'quiz'; continue }
    if ($line.StartsWith('[PANTALLA INICIAL')) { $mode = 'qstart'; continue }
    switch ($mode) {
      'html' { $html.Add($line) }
      'chat' { $chat.Add($line) }
      'quiz' { if ($line -like '<div class="quiz-player-layout__main"*') { $quizQ.Add($line) } }
      'qstart' { if ($line) { $quizStart += $line } }
    }
  }
  if ($html.Count) { $t.html = Fix-Html ((($html -join "`n").Trim())) }
  if ($chat.Count) {
    $c = $chat -join "`n"
    $msgs = @()
    foreach ($mm in [regex]::Matches($c, 'chat-element-message__name">([^<]*)</span><span class="chat-element-message__text">([\s\S]*?)</span></div></div></div><span class="chat-element-message__date">([^<]*)<')) {
      $msgs += [ordered]@{ name = $mm.Groups[1].Value; text = $mm.Groups[2].Value.Trim(); time = ([regex]::Match($mm.Groups[3].Value, '\d{1,2}:\d{2}').Value) }
    }
    $t.chat = $msgs
  }
  if ($quizQ.Count) {
    $qs = @()
    foreach ($q in $quizQ) {
      $kind = if ($q -match 'class="qp-single"') { 'single' } elseif ($q -match 'class="qp-multi"') { 'multi' } elseif ($q -match 'class="qp-sort"') { 'sort' } else { 'unknown' }
      $text = [regex]::Match($q, 'qp-question-area__question">([^<]*)<').Groups[1].Value
      $opts = @(); foreach ($om in [regex]::Matches($q, 'qp-(?:single__label|multi__label|sort__text)">([^<]*)<')) { $opts += $om.Groups[1].Value }
      $img = [regex]::Match($q, '<img src="([^"]+)"').Groups[1].Value
      $qs += [ordered]@{ type = $kind; q = $text; options = $opts; img = (Fix-Html $img) }
    }
    $t.questions = $qs
  }
  if ($quizStart) { $t.quizStartHtml = $quizStart }
  $tasks += $t
}

# ---------- JSON out ----------
$json = $tasks | ConvertTo-Json -Depth 8
$hdr = "/* Course 2321 · Lesson 48891 · task content (generated from Leccion1_HTML_compilado.txt by gen_2321.ps1; do not edit by hand) */`n"
[IO.File]::WriteAllText("$Out\courses\2321\lesson-48891.raw.js", $hdr + "window.BO_RAW_48891 = " + $json + ";`n", $utf8)

# ---------- CSS out ----------
$ci = [array]::IndexOf($L, ($L | Where-Object { $_ -like '===== CSS GLOBAL*' } | Select-Object -First 1))
$rules = $L[($ci + 1)..($L.Length - 1)] | Where-Object {
  $_ -and $_ -notmatch '^\.(EUCookie|banner_ad)' -and $_ -notmatch '^\.ri-24-hours-fill'
}
$css = ($rules -join "`n")
$css = [regex]::Replace($css, '\[data-v-[0-9a-f]+\]', '')
$css = $css -replace 'font-family: BasisGrotesqueProBold', 'font-family: var(--pf-font); font-weight: 700' -replace 'font-family: BasisGrotesqueProMedium', 'font-family: var(--pf-font); font-weight: 500' -replace 'font-family: BasisGrotesquePro\b', 'font-family: var(--pf-font)'
[IO.File]::WriteAllText("$Out\assets\platform-captured.css", "/* CSS captured from learn.kodland.org (lesson 1, course 2321); data-v scopes removed. */`n" + $css + "`n", $utf8)

"tasks: " + $tasks.Count
$tasks | ForEach-Object { "{0} {1} html={2} chat={3} q={4}" -f $_.n, $_.id, ($(if ($_.html) { $_.html.Length } else { 0 })), ($(if ($_.chat) { @($_.chat).Count } else { 0 })), ($(if ($_.questions) { @($_.questions).Count } else { 0 })) }
