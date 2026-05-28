param(
  [string]$EnvFile = ".env",
  [string[]]$Targets = @("production", "preview", "development"),
  [switch]$Sensitive,
  [switch]$DryRun
)

$ErrorActionPreference = "Stop"

if (-not (Get-Command vercel -ErrorAction SilentlyContinue)) {
  throw "Vercel CLI is not installed or not available in PATH."
}

if (-not (Test-Path -LiteralPath $EnvFile)) {
  throw "Env file not found: $EnvFile"
}

$projectRoot = Resolve-Path "."
$envPath = Resolve-Path -LiteralPath $EnvFile

if (-not ($envPath.Path.StartsWith($projectRoot.Path))) {
  throw "Refusing to read env file outside the project: $($envPath.Path)"
}

$entries = [ordered]@{}

Get-Content -LiteralPath $envPath | ForEach-Object {
  $line = $_.Trim()

  if (-not $line -or $line.StartsWith("#")) {
    return
  }

  $separator = $line.IndexOf("=")
  if ($separator -lt 1) {
    return
  }

  $key = $line.Substring(0, $separator).Trim()
  $value = $line.Substring($separator + 1).Trim()
  $value = $value -replace '^(["''])|(["''])$', ''

  if ($key -eq "REDIS_URL") {
    $redisMatch = [regex]::Match($value, "redis(?:s)?://\S+$")
    if ($redisMatch.Success) {
      $value = $redisMatch.Value
    }
  }

  if ($value -and $value -ne "CHANGE_THIS_SECRET") {
    $entries[$key] = $value
  }
}

if ($entries.Count -eq 0) {
  throw "No usable env values found in $EnvFile."
}

foreach ($key in $entries.Keys) {
  foreach ($target in $Targets) {
    Write-Host "Setting $key for $target"

    if ($DryRun) {
      continue
    }

    $args = @("env", "add", $key, $target)
    if ($Sensitive) {
      $args += "--sensitive"
    }

    $entries[$key] | vercel @args
  }
}

if ($DryRun) {
  Write-Host "Dry run complete. No values were sent to Vercel."
} else {
  Write-Host "Done. Pull them back locally with: vercel env pull .env.local --yes"
}
