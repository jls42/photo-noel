# Fait de ce PC un point d'accès Wi-Fi, sans Internet. Lancé par le gardien (lib/gardien/borne.mjs).
#
# Les réglages de Windows refusent d'ouvrir un « point d'accès mobile » sans connexion à partager. Wi-Fi Direct
# s'en passe : c'est ce que Microsoft recommande aux programmes (exemple officiel « WiFiDirectLegacyAP »).
#
# Le nom et le mot de passe arrivent par BORNE_NOM et BORNE_CLE. La borne reste ouverte tant que l'entrée de ce
# script l'est aussi : si le gardien s'arrête, même brutalement, le Wi-Fi s'arrête avec lui.
#
# -Preparer : compile borne.cs une fois pour toutes, à l'installation. Mais Smart App Control, actif d'office sur des
# Windows 11 récents, refuse tout programme qu'il ne connaît pas, donc borne.dll. On s'en passe alors : borne.cs est
# compilé en mémoire à chaque ouverture, comme le fait Add-Type.
param([switch]$Preparer)

$ErrorActionPreference = 'Stop'
$prete = Join-Path $PSScriptRoot 'borne.dll'

# Add-Type ne sait pas lire les .winmd : on appelle le compilateur de Windows sans passer par lui.
function Compiler([string]$Sortie) {
    $dotnet = [Runtime.InteropServices.RuntimeEnvironment]::GetRuntimeDirectory()
    $windows = Join-Path $env:SystemRoot 'System32\WinMetadata'
    $options = New-Object CodeDom.Compiler.CompilerParameters
    if ($Sortie) { $options.OutputAssembly = $Sortie } else { $options.GenerateInMemory = $true }
    foreach ($nom in 'System', 'System.Core', 'System.Runtime', 'System.Runtime.InteropServices.WindowsRuntime') {
        [void]$options.ReferencedAssemblies.Add((Join-Path $dotnet "$nom.dll"))
    }
    foreach ($nom in 'Windows.Foundation', 'Windows.Devices', 'Windows.Security') {
        [void]$options.ReferencedAssemblies.Add((Join-Path $windows "$nom.winmd"))
    }
    $source = Join-Path $PSScriptRoot 'borne.cs'
    $resultat = (New-Object Microsoft.CSharp.CSharpCodeProvider).CompileAssemblyFromFile($options, $source)
    if ($resultat.Errors.HasErrors) { throw ($resultat.Errors | Select-Object -First 3 | Out-String) }
    $resultat.CompiledAssembly
}

function Charger {
    if (-not (Test-Path $prete)) { return Compiler }
    # Accepté à l'installation, ce fichier peut être refusé ce soir : la protection s'active parfois toute seule.
    try { [Reflection.Assembly]::LoadFrom($prete) } catch { Compiler }
}

if ($Preparer) {
    # Dans un fichier, sinon en mémoire. Rien en retour, sans erreur : Windows a refusé de charger le fichier.
    foreach ($sortie in $prete, '') {
        $bonne = try { [bool](Compiler $sortie) } catch { $false }
        if ($bonne) { exit 0 }
        Remove-Item $prete -ErrorAction SilentlyContinue
    }
    exit 1
}

$borne = $null
try {
    $borne = (Charger).GetType('Borne')
    $borne::Ouvrir($env:BORNE_NOM, $env:BORNE_CLE)
    while ($null -ne [Console]::In.ReadLine()) { }
} catch {
    [Console]::Out.WriteLine("echec $($_.Exception.Message -replace '\s+', ' ')")
    exit 1
} finally {
    if ($borne) { $borne::Fermer() }
}
