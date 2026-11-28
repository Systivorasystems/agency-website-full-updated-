# Adds <TeamSection /> to src/routes/about.tsx (safe: only 2 small inserts, rest of file untouched)
$path = Join-Path $PSScriptRoot "src\routes\about.tsx"
$text = [System.IO.File]::ReadAllText($path)
if ($text.Contains("TeamSection")) { Write-Host "Already applied."; exit 0 }

$importAnchor = 'import { Link } from "@tanstack/react-router";'
$sectionAnchor = '{/* Journey + pillars */}'
if (-not $text.Contains($importAnchor) -or -not $text.Contains($sectionAnchor)) {
  Write-Host "Anchor not found - about.tsx has changed. Add manually (see chat)." ; exit 1
}
$text = $text.Replace($importAnchor, $importAnchor + "`nimport { TeamSection } from `"@/components/site/TeamSection`";")
$text = $text.Replace($sectionAnchor, "<TeamSection />`n`n        " + $sectionAnchor)
[System.IO.File]::WriteAllText($path, $text, (New-Object System.Text.UTF8Encoding($false)))
Write-Host "Done: TeamSection added to about.tsx"
