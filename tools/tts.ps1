# Free placeholder voice: Windows built-in speech. Reads narration from script.md (skips "> CAMERA" lines and headings).
# Usage: powershell -ExecutionPolicy Bypass -File tools/tts.ps1 projects/<name> [-Voice "Microsoft David Desktop"] [-Rate 0]
param([Parameter(Mandatory)][string]$Project, [string]$Voice = "Microsoft David Desktop", [int]$Rate = 0)
Add-Type -AssemblyName System.Speech
$lines = Get-Content (Join-Path $Project 'script.md') | Where-Object { $_.Trim() -and -not $_.TrimStart().StartsWith('>') -and -not $_.TrimStart().StartsWith('#') }
$text = ($lines -join ' ')
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$s.SelectVoice($Voice)
$s.Rate = $Rate
$fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(44100, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
$out = (Resolve-Path $Project).Path + '\voice.wav'
$s.SetOutputToWaveFile($out, $fmt)
$s.Speak($text)
$s.Dispose()
Write-Output "wrote $out"
