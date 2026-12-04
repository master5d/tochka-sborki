# pwsh hub/scripts/quest-assets.test.ps1 — exits 1 on the first failed case.
# Reads quest-assets.ps1 through the parser (never runs it: the script writes into public/quest).
$ErrorActionPreference = 'Stop'
$path = Join-Path $PSScriptRoot 'quest-assets.ps1'
$tokens = $null; $errs = $null
$ast = [System.Management.Automation.Language.Parser]::ParseFile($path, [ref]$tokens, [ref]$errs)
$fail = 0
function Case($name, [scriptblock]$body) { try { & $body; "ok   $name" } catch { "FAIL $name :: $_"; $script:fail++ } }
# Flat layout (ULTRA, 2026-11-26): NAUTILUS lives at C:\telo\<compass emoji>-NAUTILUS. Emoji built from its
# code point so this file stays parseable whatever encoding the host guesses.
$flat = 'C:\telo\' + [char]::ConvertFromUtf32(0x1F9ED) + '-NAUTILUS\'
function Default($name) {
  $p = $ast.ParamBlock.Parameters | Where-Object { $_.Name.VariablePath.UserPath -eq $name }
  if (-not $p) { throw "no param $name" }
  $p.DefaultValue.SafeGetValue()
}
Case 'script parses'                    { if ($errs.Count) { throw ($errs | ForEach-Object Message) -join '; ' } }
foreach ($n in 'Media', 'Loops', 'Plates') {
  Case "default `$$n is in flat NAUTILUS" ([scriptblock]::Create("if (-not (Default '$n').StartsWith(`$flat)) { throw (Default '$n') }"))
  Case "default `$$n has no Efforts"      ([scriptblock]::Create("if ((Default '$n') -match 'Efforts') { throw (Default '$n') }"))
  # world-v3 worktree exists on neither laptop (review 2026-12-03): defaults point at the main tree.
  Case "default `$$n has no .worktrees"   ([scriptblock]::Create("if ((Default '$n') -match '\.worktrees') { throw (Default '$n') }"))
}
# Emoji literal in a BOM-less file is mojibake under Windows PowerShell 5.1 — the script must refuse it.
Case 'requires PowerShell 7'            { if (-not $ast.ScriptRequirements -or $ast.ScriptRequirements.RequiredPSVersion -lt [version]'7.0') { throw 'no #Requires -Version 7' } }
if ($fail) { exit 1 }
