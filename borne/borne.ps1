# Fait de ce PC un point d'accès Wi-Fi, sans Internet. Lancé par le gardien (lib/gardien/borne.mjs).
#
# Les réglages de Windows refusent d'ouvrir un « point d'accès mobile » sans connexion à partager. Wi-Fi Direct
# s'en passe : c'est ce que Microsoft recommande aux programmes (exemple officiel « WiFiDirectLegacyAP »).
#
# Le nom et le mot de passe arrivent par BORNE_NOM et BORNE_CLE. La borne reste ouverte tant que l'entrée de ce
# script l'est aussi : si le gardien s'arrête, même brutalement, le Wi-Fi s'arrête avec lui.
#
# borne.cs est compilé ici, en mémoire, chaque fois qu'on ouvre le Wi-Fi. Le faire une fois pour toutes laisserait sur le disque un
# programme que Windows ne connaît pas : Smart App Control le refuse, et l'annonce dans un message qui inquiète pour rien.

$ErrorActionPreference = 'Stop'

# Add-Type ne sait pas lire les .winmd : on appelle le compilateur de Windows sans passer par lui.
function Compiler {
    $dotnet = [Runtime.InteropServices.RuntimeEnvironment]::GetRuntimeDirectory()
    $windows = Join-Path $env:SystemRoot 'System32\WinMetadata'
    $options = New-Object CodeDom.Compiler.CompilerParameters
    $options.GenerateInMemory = $true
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

$borne = $null
try {
    $borne = (Compiler).GetType('Borne')
    $borne::Ouvrir($env:BORNE_NOM, $env:BORNE_CLE)
    while ($null -ne [Console]::In.ReadLine()) { }
} catch {
    [Console]::Out.WriteLine("echec $($_.Exception.Message -replace '\s+', ' ')")
    exit 1
} finally {
    if ($borne) { $borne::Fermer() }
}
