// Un point d'accès Wi-Fi sans Internet, par Wi-Fi Direct : n'importe quel téléphone s'y relie comme à une box.
//
// Compilé au lancement par borne.ps1, avec le compilateur de Windows (C# 5) : aucun .exe à distribuer.
// Chaque nouvelle est une ligne de texte, « état détail », que lit lib/gardien/borne.mjs.

using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Threading;
using Windows.Devices.Enumeration;
using Windows.Devices.WiFiDirect;
using Windows.Foundation;
using Windows.Security.Credentials;

public static class Borne
{
    const int PatienceAdresse = 12; // demi-secondes : Windows met un instant à donner son adresse à la carte
    // Celle qu'il donne à un PC qui partage.
    static readonly string AdresseHabituelle = new IPAddress(new byte[] { 192, 168, 137, 1 }).ToString();

    static readonly object Verrou = new object();
    static readonly Dictionary<string, WiFiDirectDevice> Appareils = new Dictionary<string, WiFiDirectDevice>();
    static WiFiDirectAdvertisementPublisher emetteur;
    static WiFiDirectConnectionListener accueil;
    static string annoncee;

    public static void Ouvrir(string nom, string cle)
    {
        accueil = new WiFiDirectConnectionListener();
        accueil.ConnectionRequested += Accueillir;
        emetteur = new WiFiDirectAdvertisementPublisher();
        emetteur.StatusChanged += Suivre;
        emetteur.Advertisement.IsAutonomousGroupOwnerEnabled = true;
        WiFiDirectLegacySettings reseau = emetteur.Advertisement.LegacySettings;
        reseau.IsEnabled = true;
        reseau.Ssid = nom;
        reseau.Passphrase = new PasswordCredential { Password = cle };
        emetteur.Start();
    }

    public static void Fermer()
    {
        if (accueil != null)
        {
            accueil.ConnectionRequested -= Accueillir;
        }
        if (emetteur != null)
        {
            emetteur.StatusChanged -= Suivre; // un arrêt voulu n'est pas une coupure
            if (emetteur.Status == WiFiDirectAdvertisementPublisherStatus.Started)
            {
                emetteur.Stop();
            }
        }
        lock (Verrou)
        {
            foreach (WiFiDirectDevice appareil in Appareils.Values)
            {
                appareil.Dispose();
            }
            Appareils.Clear();
        }
    }

    static void Dire(string etat, object detail)
    {
        lock (Verrou)
        {
            Console.Out.WriteLine(etat + " " + detail);
            Console.Out.Flush();
        }
    }

    static void Suivre(WiFiDirectAdvertisementPublisher origine, WiFiDirectAdvertisementPublisherStatusChangedEventArgs nouvelle)
    {
        if (nouvelle.Status == WiFiDirectAdvertisementPublisherStatus.Started)
        {
            AnnoncerAdresse();
        }
        if (nouvelle.Status == WiFiDirectAdvertisementPublisherStatus.Aborted)
        {
            Dire("echec", nouvelle.Error);
        }
        if (nouvelle.Status == WiFiDirectAdvertisementPublisherStatus.Stopped)
        {
            Dire("echec", "Coupee");
        }
    }

    /// <summary>
    /// Sur certains PC, la carte n'a peut-être pas d'adresse avant l'arrivée du premier téléphone. On annonce alors celle
    /// que Windows donne d'habitude, et on revient la vérifier quand il est là.
    /// </summary>
    static void AnnoncerAdresse()
    {
        string adresse = AdresseDeLaBorne();
        for (int essai = 0; essai < PatienceAdresse && adresse == null; essai++)
        {
            Thread.Sleep(500);
            adresse = AdresseDeLaBorne();
        }
        adresse = adresse ?? annoncee ?? AdresseHabituelle;
        if (adresse == annoncee)
        {
            return;
        }
        annoncee = adresse;
        Dire("ouverte", adresse);
    }

    /// <summary>Celle de la carte « Wi-Fi Direct », une fois que Windows la lui a donnée.</summary>
    static string AdresseDeLaBorne()
    {
        return NetworkInterface.GetAllNetworkInterfaces()
            .Where(carte => carte.OperationalStatus == OperationalStatus.Up)
            .SelectMany(carte => carte.GetIPProperties().UnicastAddresses
                .Where(adresse => adresse.Address.AddressFamily == AddressFamily.InterNetwork)
                .Select(adresse => adresse.Address.ToString())
                .Where(adresse => adresse == AdresseHabituelle || carte.Description.Contains("Wi-Fi Direct")))
            .FirstOrDefault(adresse => !adresse.StartsWith("169.254."));
    }

    /// <summary>Windows ne donne d'adresse à un téléphone qu'une fois sa demande acceptée ici.</summary>
    static void Accueillir(WiFiDirectConnectionListener origine, WiFiDirectConnectionRequestedEventArgs arrivee)
    {
        try
        {
            DeviceInformation venu = arrivee.GetConnectionRequest().DeviceInformation;
            WiFiDirectDevice.FromIdAsync(venu.Id).Completed = Retenir;
        }
        catch (Exception erreur)
        {
            Dire("refus", erreur.Message);
        }
    }

    static void Retenir(IAsyncOperation<WiFiDirectDevice> demande, AsyncStatus issue)
    {
        WiFiDirectDevice appareil = issue == AsyncStatus.Completed ? demande.GetResults() : null;
        if (appareil == null)
        {
            Dire("refus", issue);
            return;
        }
        appareil.ConnectionStatusChanged += (parti, rien) => Oublier(parti);
        lock (Verrou)
        {
            Appareils[appareil.DeviceId] = appareil;
        }
        Dire("arrivee", Appareils.Count);
        AnnoncerAdresse();
    }

    static void Oublier(WiFiDirectDevice appareil)
    {
        if (appareil.ConnectionStatus != WiFiDirectConnectionStatus.Disconnected)
        {
            return;
        }
        lock (Verrou)
        {
            Appareils.Remove(appareil.DeviceId);
        }
        Dire("depart", Appareils.Count);
    }
}
