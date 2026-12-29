import type { Content } from "./types";

export const fr: Content = {
  description:
    "Réglez toute une série d’alarmes d’un coup, prouvez que vous êtes réveillé pour les arrêter et réveillez-vous avant votre arrêt. Gratuit sur Android et iOS.",
  nav: { features: "Fonctions", support: "Aide", download: "Télécharger", menu: "Menu principal" },
  footer: {
    privacy: "Politique de confidentialité",
    terms: "Conditions d’utilisation",
    deleteData: "Supprimer vos données",
    support: "Aide",
    rights: "Tous droits réservés.",
  },
  onThisPage: "Sur cette page",
  updatedLabel: "Dernière mise à jour",
  home: {
    title: "Une alarme s’ignore facilement. Réglez-en sept.",
    lead: "Alarmiq répartit une série d’alarmes sur votre matinée en une seule fois. Choisissez la première et la dernière, il calcule le reste.",
    play: "Google Play",
    appStore: "App Store",
    demo: {
      label: "Essayez : créez une série d’alarmes",
      first: "Première alarme",
      last: "Dernière alarme",
      count: "Alarmes",
      fewer: "Une alarme de moins",
      more: "Une alarme de plus",
      summary: "{n} alarmes, une toutes les {gap} minutes",
      summaryAbout: "{n} alarmes, une toutes les {gap} minutes environ",
    },
    wake: {
      title: "Pour l’arrêter, il faut avoir les idées claires",
      body: "Activez un défi de réveil et l’alarme sonne jusqu’à ce que vous l’ayez terminé. Résolvez un calcul, retrouvez les paires ou secouez le téléphone. À ce moment-là, vous êtes debout.",
      shots: {
        math: "Défi de calcul pour arrêter l’alarme",
        memory: "Défi de mémoire : retrouver les paires pour arrêter l’alarme",
        shake: "Défi : secouer le téléphone pour arrêter l’alarme",
      },
    },
    trip: {
      title: "Dormez dans le bus, pas au-delà de votre arrêt",
      body: "Choisissez où vous descendez et à quelle distance être prévenu. L’alarme de trajet suit votre position, téléphone en poche, et sonne à l’approche, même si le bus est en retard.",
      map: "Choix d’une destination sur la carte",
      arrival: "Écran d’arrivée : il est temps de descendre",
    },
    dawn: {
      title: "Debout pour le Fajr, chaque jour",
      body: "L’heure du Fajr change un peu chaque jour, et l’alarme change avec elle. Alarmiq la calcule selon votre position et la méthode de votre choix, et peut sonner quelques minutes avant.",
      sunriseTitle: "Ou un réveil en douceur",
      sunriseBody: "L’écran de lever du soleil s’éclaire avant la sonnerie : le son n’est pas la première chose que vous remarquez.",
      shot: "Écran de lever du soleil, orange, avant l’alarme",
    },
    rest: {
      title: "Tout le reste, comme une bonne horloge",
      items: {
        insights: { title: "Statistiques de sommeil", body: "Voyez en combien de temps vous vous levez, vos répétitions et votre jour le plus difficile." },
        voice: { title: "Assistant vocal", body: "Dites « toutes les 10 minutes de 7 h à 8 h » et vérifiez les alarmes avant de les enregistrer." },
        bedtime: { title: "Heure du coucher", body: "Donnez votre heure de réveil : l’app propose quand dormir, par cycles de 90 minutes." },
        clock: { title: "Horloge mondiale", body: "Vos villes côte à côte, avec le décalage horaire depuis chez vous." },
        stopwatch: { title: "Chronomètre et minuteurs", body: "Tours, comptes à rebours et un arbre qui pousse quand vous restez concentré." },
        game: { title: "Chronomètre de jeu", body: "Une pendule d’échecs à deux, ou des tours pour toute une table." },
      },
    },
    privacy: {
      title: "Pas de compte. Pas de publicité dans l’app.",
      body: "Vos alarmes et votre historique de réveil sont enregistrés sur votre téléphone. Certaines fonctions, comme les cartes et l’assistant vocal, doivent envoyer des données pour fonctionner. La politique de confidentialité précise ce qui est envoyé et à qui.",
      link: "Lire la politique de confidentialité",
    },
    get: {
      title: "Réglez ce soir vos alarmes de demain",
      body: "Gratuit, en français, anglais et arabe. Nécessite Android 8.0 ou iOS 15, ou une version ultérieure.",
    },
  },
  docs: {
    privacy: {
      title: "Politique de confidentialité",
      description: "Ce qu’Alarmiq enregistre sur votre téléphone, ce qu’il envoie, à qui, et comment refuser.",
      updated: "29 décembre 2026",
      sections: [
        {
          id: "introduction",
          title: "Introduction",
          blocks: [
            "Cette politique décrit comment **Alarmiq** (« nous ») traite les informations des utilisateurs sur Android et iOS. Alarmiq n’a pas de comptes : vous ne nous donnez jamais de nom, d’adresse e-mail ni de mot de passe pour l’utiliser.",
          ],
        },
        {
          id: "on-device",
          title: "Ce qui reste sur votre appareil",
          blocks: [
            "L’app enregistre ces informations localement. Nous ne les recevons pas.",
            [
              "**Alarmes :** heures, noms, jours de répétition et réglages, y compris les alarmes de Fajr, de souhour et de trajet.",
              "**Historique de réveil :** alarmes manquées et données à l’origine des statistiques de sommeil.",
              "**Vos fichiers :** le son, les images ou les vidéos choisis pour une alarme, et les voix que vous enregistrez pour vous réveiller.",
              "**Code-barres :** le code choisi pour arrêter une alarme, si vous utilisez ce défi.",
              "**Préférences :** villes de l’horloge mondiale, minuteurs, lieux de trajet récents, thème et langue.",
            ],
            "Si la sauvegarde de votre téléphone est activée (Google ou iCloud), elle peut inclure ces données dans votre compte Google ou Apple.",
          ],
        },
        {
          id: "leaves-device",
          title: "Ce qui quitte votre appareil",
          blocks: [
            "Certaines fonctions ont besoin d’Internet. Tout service auquel votre téléphone se connecte reçoit aussi votre adresse IP.",
            [
              "**Assistant vocal :** quand vous lui parlez, l’enregistrement est envoyé à Google Gemini pour être compris. L’app supprime ensuite sa propre copie. Google traite ce qu’il reçoit selon les [conditions de l’API Gemini](https://ai.google.dev/gemini-api/terms), et peut le conserver et l’utiliser pour améliorer ses services. Si vous ne le souhaitez pas, n’utilisez pas l’assistant vocal. Tout ce qu’il fait peut aussi se faire à la main.",
              "**Cartes et lieux :** l’alarme de trajet charge les cartes depuis OpenStreetMap. Vos recherches de lieux, les points choisis et, pour trouver le nom d’un lieu ou des résultats proches, votre position sont envoyés au service Nominatim d’OpenStreetMap. Les alarmes de Fajr et de souhour utilisent le même service pour afficher le nom de votre zone.",
              "**Notifications et réglages de l’app :** Google Firebase attribue à votre installation un identifiant et un jeton de notification, pour envoyer des notifications et vérifier les mises à jour. Les annonces sont envoyées par type de téléphone et langue de l’app.",
              "**Lecture de code-barres, sur Android :** ML Kit de Google lit le code sur votre téléphone. Google peut recevoir des détails techniques sur l’appareil, l’app et le fonctionnement du lecteur, mais pas l’image.",
              "**Rapports de plantage :** en cas de problème, Sentry reçoit l’erreur, la version de l’app et des détails techniques sur l’appareil. Nous avons désactivé le réglage qui ajoute des données personnelles à ces rapports.",
              "**Messages à l’assistance, seulement si vous nous écrivez depuis l’app :** vos messages, nos réponses, la langue et la version de l’app, le système utilisé (Android ou iOS) et votre jeton de notification sont enregistrés chez Google Firebase, dans l’Union européenne. Ils passent par Vercel, qui héberge notre site, et les réponses vous sont aussi envoyées en notification. Nous les utilisons uniquement pour vous répondre et les conservons jusqu’à ce que vous supprimiez la conversation dans l’app ou nous le demandiez.",
              "**Mesure publicitaire, seulement si vous l’activez :** voir la section suivante.",
            ],
          ],
        },
        {
          id: "meta",
          title: "SDK Meta et publicité",
          blocks: [
            "Alarmiq n’affiche pas de publicité. Nous faisons la promotion d’Alarmiq sur les services de Meta, comme Facebook et Instagram, et l’app contient le SDK Meta (Facebook) pour mesurer ces publicités. **Il est désactivé par défaut** et ne démarre que si vous activez **Partager l’activité de l’app avec Meta** dans les paramètres de l’app. Sur iPhone et iPad, vous devez aussi autoriser le suivi quand iOS vous le demande. Sinon, rien n’est partagé avec Meta.",
            "Lorsqu’il est actif, Meta peut collecter :",
            [
              "**Événements de l’app :** l’installation et l’ouverture de l’app, le début et la fin des sessions, et le fait que vous avez créé votre première alarme.",
              "**Identifiant publicitaire :** celui d’Android, ou celui d’iOS (IDFA).",
              "**Informations sur l’appareil :** par exemple le modèle, la version du système, la langue, le fuseau horaire, la version de l’app et un identifiant créé par le SDK pour cette installation.",
              "**Adresse IP.**",
            ],
            "Nous utilisons ces données à des fins d’analyse, pour mesurer l’efficacité de nos publicités et pour aider à les diffuser auprès de personnes susceptibles d’être intéressées par Alarmiq. Elles sont partagées avec Meta, qui les traite aussi selon la [politique de confidentialité de Meta](https://www.facebook.com/privacy/policy/).",
            "Nous n’envoyons jamais à Meta le nom ou l’heure de vos alarmes, vos notes, vos enregistrements vocaux, vos données de sommeil ou de réveil, votre position, votre nom, votre adresse e-mail ni votre numéro de téléphone.",
          ],
        },
        {
          id: "opt-out",
          title: "Comment refuser",
          blocks: [
            [
              "**Dans Alarmiq, sur Android et iOS :** ouvrez Paramètres, puis Confidentialité, et désactivez **Partager l’activité de l’app avec Meta**. Vous retirez ainsi votre consentement et le partage s’arrête.",
              "**Android :** vous pouvez aussi supprimer votre identifiant publicitaire dans les paramètres du téléphone, généralement sous Confidentialité, puis Annonces.",
              "**iOS :** ouvrez Réglages, Confidentialité et sécurité, Suivi, et désactivez Alarmiq. Cela arrête aussi tout partage avec Meta.",
            ],
            "Vous pouvez gérer l’utilisation par Meta des informations d’autres apps dans l’[Espace Comptes de Meta](https://accountscenter.facebook.com/).",
          ],
        },
        {
          id: "permissions",
          title: "Autorisations demandées",
          blocks: [
            [
              "**Notifications et alarmes exactes :** pour sonner et afficher les alarmes aux heures choisies.",
              "**Audio, stockage et photos :** seulement si vous choisissez votre propre sonnerie ou fond d’alarme.",
              "**Position :** seulement pour l’alarme de trajet, y compris en arrière-plan pendant un trajet actif afin de sonner à l’arrivée, et pour les heures du Fajr et du souhour.",
              "**Micro :** seulement pendant que vous parlez à l’assistant vocal ou que vous enregistrez une voix de réveil. Ces enregistrements restent sur votre téléphone.",
              "**Appareil photo :** seulement pendant que vous scannez le code-barres qui arrête une alarme. L’image est lue sur votre téléphone et n’est ni enregistrée ni envoyée.",
              "**Mouvement :** seulement pendant le défi Secousse, pour compter vos secousses. Il est lu sur votre téléphone et n’est ni enregistré ni envoyé.",
              "**Suivi, sur iOS :** seulement si vous activez le partage avec Meta.",
            ],
          ],
        },
        {
          id: "age",
          title: "Âge",
          blocks: ["Alarmiq s’adresse aux personnes de 18 ans et plus, et n’est pas conçu pour les enfants. L’app ne demande pas votre âge. Si vous pensez qu’un enfant nous a envoyé des informations, écrivez à {email} et nous les supprimerons."],
        },
        {
          id: "rights",
          title: "Vos droits",
          blocks: [
            "Selon votre lieu de résidence, vous pouvez avoir le droit d’accéder à vos données personnelles, de les faire corriger ou supprimer, d’en recevoir une copie, de vous opposer à leur utilisation ou de la limiter, et de retirer votre consentement à tout moment. Vous pouvez aussi déposer une plainte auprès de l’autorité de protection des données de votre pays. Pour exercer ces droits, écrivez à {email}.",
          ],
        },
        {
          id: "delete",
          title: "Supprimer vos données",
          blocks: [
            "Vous pouvez supprimer vous-même, à tout moment, les données présentes sur votre appareil. Les étapes, et la marche à suivre pour les données détenues par les services ci-dessus, sont sur la page [Supprimer vos données](/delete-data).",
          ],
        },
        {
          id: "contact",
          title: "Contact",
          blocks: ["Une question sur cette politique ? Écrivez à {email}."],
        },
      ],
    },
    terms: {
      title: "Conditions d’utilisation",
      description: "Les conditions d’utilisation de l’app et du site Alarmiq.",
      updated: "28 décembre 2026",
      sections: [
        {
          id: "agreement",
          title: "Acceptation des conditions",
          blocks: [
            "Ces conditions s’appliquent lorsque vous utilisez l’app Alarmiq ou ce site. « Nous » désigne le développeur d’Alarmiq. Si vous n’acceptez pas ces conditions, veuillez ne pas utiliser l’app.",
            "Google Play et l’App Store ont leurs propres conditions, qui s’appliquent aussi lorsque vous y téléchargez l’app.",
          ],
        },
        {
          id: "using",
          title: "Utiliser Alarmiq",
          blocks: [
            "Vous pouvez installer et utiliser Alarmiq sur vos propres appareils, pour un usage personnel. L’app est actuellement gratuite et ne contient aucun achat.",
            "Merci de ne pas :",
            [
              "utiliser l’app pour enfreindre la loi ou nuire à autrui ;",
              "perturber l’app ou les services auxquels elle se connecte, par exemple en les saturant de requêtes ;",
              "présenter l’app, son nom ou son logo comme les vôtres.",
            ],
          ],
        },
        {
          id: "reliability",
          title: "Ne comptez pas sur une seule alarme pour l’essentiel",
          blocks: [
            "Nous faisons tout pour que les alarmes sonnent à l’heure, mais nous ne pouvons pas garantir que chacune sonnera. Une alarme peut échouer ou être trop faible pour des raisons extérieures à l’app, par exemple :",
            [
              "un téléphone éteint, sans batterie ou en cours de mise à jour ;",
              "des autorisations de notification, d’alarme exacte ou d’arrière-plan désactivées ;",
              "des fonctions d’économie d’énergie qui ferment les apps ;",
              "le volume, le mode silencieux, Concentration ou Ne pas déranger, ou un casque ou une enceinte connectés.",
            ],
            "**Prévoyez toujours un second moyen d’être réveillé ou averti pour tout ce qui est important**, comme un traitement, un voyage, le travail ou un examen. Alarmiq n’est ni un dispositif médical ni un dispositif de sécurité.",
          ],
        },
        {
          id: "location",
          title: "Alarmes de trajet et de Fajr",
          blocks: [
            "L’alarme de trajet dépend de la position de votre téléphone, qui peut être fausse, en retard ou absente, par exemple sous terre. Restez attentif à votre trajet et ne l’utilisez jamais en conduisant.",
            "Les heures du Fajr sont calculées selon votre position et la méthode choisie. Elles peuvent différer de celles annoncées près de chez vous. Vérifiez auprès de votre mosquée ou autorité locale si l’heure exacte compte.",
          ],
        },
        {
          id: "voice",
          title: "Assistant vocal et statistiques",
          blocks: [
            "L’assistant vocal utilise l’intelligence artificielle et peut mal vous comprendre. Vérifiez l’alarme proposée avant de vous y fier.",
            "Les statistiques de sommeil et le calcul de l’heure du coucher donnent des informations générales, issues de vos alarmes et de cycles de sommeil typiques. Ce ne sont pas des conseils médicaux.",
          ],
        },
        {
          id: "third-party",
          title: "Services d’autres entreprises",
          blocks: [
            "Certaines fonctions utilisent des services gérés par d’autres, dont Google, OpenStreetMap, Sentry et, si vous l’activez, Meta. Nous ne les contrôlons pas, et une fonction peut s’arrêter s’ils changent ou sont indisponibles. Données cartographiques © les contributeurs d’OpenStreetMap.",
          ],
        },
        {
          id: "privacy",
          title: "Confidentialité",
          blocks: [
            "La [politique de confidentialité](/privacy) explique ce que l’app enregistre, ce qu’elle envoie et vos choix.",
          ],
        },
        {
          id: "your-content",
          title: "Votre contenu et le nôtre",
          blocks: [
            "Les noms de vos alarmes, vos sons, images et vidéos restent à vous. N’utilisez que des fichiers que vous avez le droit d’utiliser.",
            "Le nom, le logo et le design d’Alarmiq nous appartiennent ou appartiennent à nos concédants. Les parties open source de l’app sont couvertes par leurs propres licences, et rien ici ne limite les droits qu’elles vous accordent.",
          ],
        },
        {
          id: "changes",
          title: "Évolution de l’app et des conditions",
          blocks: [
            "Nous pouvons ajouter, modifier ou retirer des fonctions, ou cesser de proposer l’app. Nous pouvons aussi mettre à jour ces conditions. La date en haut indique la dernière version ; continuer à utiliser l’app après un changement signifie que vous l’acceptez.",
            "Vous pouvez cesser d’utiliser Alarmiq à tout moment en le désinstallant.",
          ],
        },
        {
          id: "liability",
          title: "Garantie et responsabilité",
          blocks: [
            "Alarmiq est fourni « en l’état » et « selon disponibilité ». Dans les limites permises par la loi, nous ne garantissons pas qu’il fonctionnera toujours, sera sans erreur ou conviendra à un usage particulier.",
            "Dans les limites permises par la loi, nous ne sommes pas responsables des pertes liées à l’utilisation de l’app ou à l’impossibilité de l’utiliser, y compris une alarme qui n’a pas sonné, un rendez-vous ou un arrêt manqué.",
            "Certains pays n’autorisent pas ces limites. Rien dans ces conditions ne vous retire les droits que la loi vous accorde en tant que consommateur, ni ne limite une responsabilité qui ne peut l’être légalement.",
          ],
        },
        {
          id: "contact",
          title: "Contact",
          blocks: ["Une question sur ces conditions ? Écrivez à {email}."],
        },
      ],
    },
    "delete-data": {
      title: "Supprimer vos données",
      description: "Comment supprimer vos données Alarmiq sur Android et iOS, et nous demander de supprimer le reste.",
      updated: "28 décembre 2026",
      sections: [
        {
          id: "device",
          title: "Supprimer les données de votre appareil",
          blocks: [
            "Alarmiq n’a pas de comptes. Vos alarmes, votre historique de réveil et vos préférences sont enregistrés sur votre appareil, et vous pouvez les supprimer vous-même :",
            [
              "**Une alarme :** ouvrez l’alarme dans l’app et supprimez-la.",
              "**Historique de réveil :** ouvrez Statistiques de sommeil dans l’app et choisissez **Effacer les données**.",
              "**Messages à l’assistance :** dans les paramètres de l’app, ouvrez **Nous contacter** et choisissez **Supprimer la conversation**. Notre copie est aussi supprimée. Faites-le avant de supprimer l’app.",
              "**Tout, sur Android :** ouvrez les paramètres du téléphone, puis Applications, Alarmiq, Stockage, et appuyez sur **Vider l’espace de stockage** (ou **Effacer les données** sur certains téléphones). Désinstaller l’app les supprime aussi.",
              "**Tout, sur iOS :** touchez l’icône Alarmiq de façon prolongée, puis choisissez Supprimer l’app.",
            ],
            "Si votre téléphone est sauvegardé sur Google ou iCloud, une copie peut y rester jusqu’à ce que vous l’y supprimiez.",
          ],
        },
        {
          id: "meta",
          title: "Arrêter le partage avec Meta",
          blocks: [
            "Le partage avec Meta est désactivé, sauf si vous l’avez activé. Pour l’arrêter, ouvrez Paramètres dans Alarmiq, puis Confidentialité, et désactivez **Partager l’activité de l’app avec Meta**. Faites-le avant de supprimer l’app.",
            "Pour les informations déjà reçues par Meta, utilisez l’[Espace Comptes de Meta](https://accountscenter.facebook.com/) ou consultez la [politique de confidentialité de Meta](https://www.facebook.com/privacy/policy/).",
          ],
        },
        {
          id: "request",
          title: "Nous demander de supprimer des données",
          blocks: [
            "Pour demander la suppression de données détenues par les services utilisés par Alarmiq, comme les rapports de plantage ou les messages à l’assistance, écrivez à {email} avec l’objet « Supprimer mes données ». Indiquez si vous utilisez Android ou iOS, le modèle de votre appareil et la période approximative d’utilisation. Comme Alarmiq n’a pas de comptes, nous ne pourrons peut-être pas identifier vos données sans ces détails.",
            "La [politique de confidentialité](/privacy) explique ce qui est collecté et pourquoi.",
          ],
        },
      ],
    },
    support: {
      title: "Aide",
      description: "Réponses sur les alarmes, les sons, les trajets et la confidentialité d’Alarmiq, et comment nous écrire.",
      sections: [
        {
          id: "not-ringing",
          title: "Mon alarme n’a pas sonné, ou trop doucement",
          blocks: [
            [
              "Autorisez les notifications d’Alarmiq dans les paramètres du téléphone.",
              "Sur Android, autorisez les alarmes exactes et désactivez l’optimisation de la batterie pour Alarmiq. L’écran des alarmes affiche un bandeau s’il en manque une.",
              "Vérifiez le volume dans les paramètres d’Alarmiq, ainsi que les modes Concentration ou Ne pas déranger.",
              "Ne forcez pas la fermeture de l’app depuis l’écran des apps récentes.",
            ],
          ],
        },
        {
          id: "batch",
          title: "Comment régler plusieurs alarmes à la fois ?",
          blocks: [
            "Appuyez sur le bouton plus, choisissez **Alarmes multiples**, puis l’heure de début, l’heure de fin et le nombre d’alarmes. L’écran affiche toutes les heures de sonnerie avant l’enregistrement.",
          ],
        },
        {
          id: "sound",
          title: "Puis-je utiliser ma propre sonnerie ?",
          blocks: [
            "Oui. Ouvrez les paramètres de l’app, appuyez sur **Sonnerie** sous Son et défi, et choisissez un fichier audio de votre téléphone. La sonnerie s’applique à toutes vos alarmes.",
          ],
        },
        {
          id: "trip",
          title: "Pourquoi l’alarme de trajet a-t-elle toujours besoin de ma position ?",
          blocks: [
            "Pour pouvoir sonner quand le téléphone est verrouillé dans votre poche. Elle ne suit votre position que pendant un trajet actif.",
          ],
        },
        {
          id: "data",
          title: "Mes données sont-elles privées ?",
          blocks: [
            "Vos alarmes et votre historique sont enregistrés sur votre téléphone, sans compte. Certaines fonctions envoient des données aux services qui les font fonctionner. Consultez la [politique de confidentialité](/privacy) ou comment [supprimer vos données](/delete-data).",
          ],
        },
        {
          id: "contact",
          title: "Toujours bloqué ?",
          blocks: [
            "Dans la dernière version de l’app, ouvrez les paramètres et touchez **Nous contacter**. Notre réponse arrive dans l’app. Vous pouvez aussi écrire à {email}. Indiquez le modèle de votre téléphone, sa version d’Android ou d’iOS et ce que vous attendiez.",
          ],
        },
      ],
    },
  },
};
