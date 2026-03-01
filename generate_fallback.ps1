Param(
    [string]$OutputPath = "d:\projects\laravel\radio-azura\storage\app\public\default-fallback.wav",
    [string]$Text = "Welcome To Radio Azura. The stream will begin shortly. Thank you."
)

Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
# Optional: set a slower rate
$synth.Rate = -1

# ensure directory exists
$dir = Split-Path $OutputPath
if (-not (Test-Path $dir)) {
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
}

$synth.SetOutputToWaveFile($OutputPath)
$synth.Speak($Text)
$synth.Dispose()

Write-Host "Created file at $OutputPath"
