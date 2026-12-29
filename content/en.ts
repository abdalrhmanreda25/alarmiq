import type { Content } from "./types";

export const en: Content = {
  description:
    "Set a whole run of alarms in one go, prove you are awake to stop them, and get woken before your stop. Free for Android and iOS.",
  nav: { features: "Features", support: "Support", download: "Get the app", menu: "Main menu" },
  footer: {
    privacy: "Privacy policy",
    terms: "Terms and conditions",
    deleteData: "Delete your data",
    support: "Support",
    rights: "All rights reserved.",
  },
  onThisPage: "On this page",
  updatedLabel: "Last updated",
  home: {
    title: "One alarm is easy to ignore. Set seven.",
    lead: "Alarmiq spreads a run of alarms across your morning in one go. Pick when the first and last should ring, and it works out the rest.",
    play: "Google Play",
    appStore: "App Store",
    demo: {
      label: "Try it: build a run of alarms",
      first: "First alarm",
      last: "Last alarm",
      count: "Alarms",
      fewer: "One alarm fewer",
      more: "One alarm more",
      summary: "{n} alarms, one every {gap} minutes",
      summaryAbout: "{n} alarms, one about every {gap} minutes",
    },
    wake: {
      title: "Stopping it takes a clear head",
      body: "Turn on a wake-up challenge and the alarm keeps ringing until you finish it. Solve a sum, match the cards or shake the phone. By then you are up.",
      shots: {
        math: "Math challenge: solve 9 × 4 to turn off the alarm",
        memory: "Memory challenge: match all pairs to turn off the alarm",
        shake: "Shake challenge: shake the phone to turn off the alarm",
      },
    },
    trip: {
      title: "Sleep on the bus, not past your stop",
      body: "Choose where you are getting off and how far ahead you want to know. Trip Alarm follows your location with the phone in your pocket and rings as you get close, however late the bus is.",
      map: "Choosing a destination on the map",
      arrival: "The arrival screen: you're here, time to get off",
    },
    dawn: {
      title: "Up for Fajr, every day",
      body: "Fajr moves a little each day, and the alarm moves with it. Alarmiq works out the time from your location, using the calculation method you choose, and can ring a few minutes before.",
      sunriseTitle: "Or wake up slowly",
      sunriseBody: "The sunrise screen warms up before the alarm rings, so the sound is not the first thing you notice.",
      shot: "The sunrise screen, glowing orange before the alarm",
    },
    rest: {
      title: "Everything else a clock should do",
      items: {
        insights: { title: "Sleep insights", body: "See how quickly you get up, how often you snooze and which day is hardest." },
        voice: { title: "Voice assistant", body: "Say “every 10 minutes from 7 to 8” and check the alarms before they are saved." },
        bedtime: { title: "Bedtime calculator", body: "Give it your wake-up time and it suggests when to sleep, in 90-minute cycles." },
        clock: { title: "World clock", body: "Your cities side by side, with the hour difference from where you are." },
        stopwatch: { title: "Stopwatch and timers", body: "Laps, countdowns and a tree that grows while you focus." },
        game: { title: "Game timer", body: "A chess clock for two, or turns for a whole table." },
      },
    },
    privacy: {
      title: "No account. No ads in the app.",
      body: "Your alarms and wake-up history are stored on your phone. Some features, such as maps and the voice assistant, need to send data to work. The privacy policy says exactly what goes where.",
      link: "Read the privacy policy",
    },
    get: {
      title: "Set tomorrow's alarms tonight",
      body: "Free, in English, Arabic and French. Needs Android 8.0 or iOS 15, or later.",
    },
  },
  docs: {
    privacy: {
      title: "Privacy policy",
      description: "What Alarmiq stores on your phone, what it sends, to whom, and how to opt out.",
      updated: "December 29, 2026",
      sections: [
        {
          id: "introduction",
          title: "Introduction",
          blocks: [
            "This policy describes how **Alarmiq** (“we”, “our” or “us”) handles user information on Android and iOS. Alarmiq has no accounts: you never give us a name, email address or password to use it.",
          ],
        },
        {
          id: "on-device",
          title: "What stays on your device",
          blocks: [
            "The app stores this information locally. We do not receive it.",
            [
              "**Alarms:** times, names, repeat days and settings, including Fajr, suhoor and trip alarms.",
              "**Wake-up history:** missed alarms and the records behind Sleep Insights.",
              "**Your files:** the audio, images or videos you pick for an alarm, and the voices you record to wake up to.",
              "**Barcode:** the code you pick to stop an alarm, if you use that challenge.",
              "**Preferences:** world clock cities, timers, recent trip places, theme and language.",
            ],
            "If your phone's own backup is on (Google or iCloud), it may include this data under your Google or Apple account.",
          ],
        },
        {
          id: "leaves-device",
          title: "What leaves your device",
          blocks: [
            "Some features need the internet. Any service your phone connects to also receives your IP address.",
            [
              "**Voice assistant:** when you speak to it, the recording is sent to Google Gemini to be understood. The app deletes its own copy of the recording afterwards. Google handles what it receives under the [Gemini API terms](https://ai.google.dev/gemini-api/terms), and may keep it and use it to improve its services. If you do not want this, do not use the voice assistant. Everything it does can also be done by hand.",
              "**Maps and places:** Trip Alarm loads map tiles from OpenStreetMap. Place searches, the points you pick and, to look up place names or nearby results, your location are sent to OpenStreetMap's Nominatim service. The Fajr and suhoor alarms use the same service to show the name of your area.",
              "**Push notifications and app settings:** Google Firebase gives your app installation an identifier and a notification token, so we can send notifications and check for app updates. Announcements are sent by type of phone and app language.",
              "**Barcode scanning, on Android:** Google's ML Kit reads the barcode on your phone. Google may receive technical details about the device and the app, and how well the scanner works, but not the picture.",
              "**Crash reports:** when something goes wrong, Sentry receives the error, the app version and technical details about the device. We have turned off the setting that adds personal details to these reports.",
              "**Messages to support, only if you write to us from the app:** your messages, our replies, the app's language and version, whether you use Android or iOS, and your notification token are stored with Google Firebase in the European Union. They pass through Vercel, which hosts our website, and replies are also sent to you as notifications. We use them only to answer you, and keep them until you delete the conversation in the app or ask us to.",
              "**Ad measurement, only if you turn it on:** see the next section.",
            ],
          ],
        },
        {
          id: "meta",
          title: "Meta SDK and advertising",
          blocks: [
            "Alarmiq does not show ads. We advertise Alarmiq on Meta's services, such as Facebook and Instagram, and the app includes the Meta (Facebook) SDK to measure those ads. **It is off by default** and starts only if you turn on **Share app activity with Meta** in the app's Settings. On iPhone and iPad, you must also allow tracking when iOS asks. If you do not, nothing is shared with Meta.",
            "While it is on, Meta may collect:",
            [
              "**App events:** that the app was installed and opened, how sessions start and end, and that you created your first alarm.",
              "**Advertising ID:** the Android advertising ID, or the iOS advertising identifier (IDFA).",
              "**Device information:** such as model, operating system version, language, time zone, app version and an identifier the SDK creates for this installation.",
              "**IP address.**",
            ],
            "We use this for analytics, to measure how well our ads work, and to help deliver our ads to people likely to be interested in Alarmiq. This information is shared with Meta, which also handles it under the [Meta Privacy Policy](https://www.facebook.com/privacy/policy/).",
            "We never send Meta your alarm names or times, notes, voice recordings, sleep or wake-up data, location, name, email address or phone number.",
          ],
        },
        {
          id: "opt-out",
          title: "How to opt out",
          blocks: [
            [
              "**In Alarmiq, on Android and iOS:** open Settings, find Privacy, and turn off **Share app activity with Meta**. This withdraws your consent and stops further sharing.",
              "**Android:** you can also delete your advertising ID in the phone's settings, usually under Privacy, then Ads.",
              "**iOS:** go to Settings, Privacy & Security, Tracking, and turn off Alarmiq. This also stops all sharing with Meta.",
            ],
            "You can manage how Meta uses information from other apps in [Meta Accounts Center](https://accountscenter.facebook.com/).",
          ],
        },
        {
          id: "permissions",
          title: "Permissions the app asks for",
          blocks: [
            [
              "**Notifications and exact alarms:** to ring and show alarms at the times you set.",
              "**Audio, storage and photos:** only if you choose your own ringtone or alarm background.",
              "**Location:** only for Trip Alarm, including in the background while a trip is active so it can ring on arrival, and for Fajr and suhoor times.",
              "**Microphone:** only while you talk to the voice assistant or record a voice to wake up to. Those recordings stay on your phone.",
              "**Camera:** only while you scan the barcode that stops an alarm. The picture is read on your phone and is not saved or sent.",
              "**Motion:** only during the shake challenge, to count your shakes. It is read on your phone and is not saved or sent.",
              "**Tracking, on iOS:** only if you turn on sharing with Meta.",
            ],
          ],
        },
        {
          id: "age",
          title: "Age",
          blocks: ["Alarmiq is meant for people aged 18 and over, and is not made for children. The app does not ask for your age. If you think a child has sent us information, write to {email} and we will delete it."],
        },
        {
          id: "rights",
          title: "Your rights",
          blocks: [
            "Depending on where you live, you may have the right to ask for access to your personal data, to have it corrected or deleted, to receive a copy, to object to or restrict its use, and to withdraw consent at any time. You may also complain to your local data protection authority. To use any of these rights, write to {email}.",
          ],
        },
        {
          id: "delete",
          title: "Delete your data",
          blocks: [
            "You can delete the data on your device yourself, at any time. The steps, and how to ask about data held by the services above, are on the [Delete your data](/delete-data) page.",
          ],
        },
        {
          id: "contact",
          title: "Contact",
          blocks: ["Questions about this policy? Write to {email}."],
        },
      ],
    },
    terms: {
      title: "Terms and conditions",
      description: "The terms for using the Alarmiq app and website.",
      updated: "December 28, 2026",
      sections: [
        {
          id: "agreement",
          title: "Agreeing to these terms",
          blocks: [
            "These terms apply when you use the Alarmiq app or this website. “We”, “our” and “us” mean the developer of Alarmiq. If you do not agree with the terms, please do not use the app.",
            "Google Play and the App Store have their own terms, which also apply when you download the app from them.",
          ],
        },
        {
          id: "using",
          title: "Using Alarmiq",
          blocks: [
            "You may install and use Alarmiq on your own devices, for personal use. The app is currently free and has no purchases inside it.",
            "Please do not:",
            [
              "use the app to break the law or harm other people;",
              "interfere with the app or the services it connects to, for example by flooding them with requests;",
              "present the app, its name or its logo as your own.",
            ],
          ],
        },
        {
          id: "reliability",
          title: "Do not rely on one alarm for something critical",
          blocks: [
            "We work hard to make alarms ring on time, but we cannot promise that every alarm will ring. An alarm can fail or be too quiet for reasons outside the app, such as:",
            [
              "a phone that is off, out of battery or being updated;",
              "notification, exact alarm or background permissions that are switched off;",
              "battery-saving features that close apps;",
              "volume, silent, Focus or Do Not Disturb settings, or connected headphones and speakers.",
            ],
            "**Always keep a second way of being woken or reminded for anything important**, such as medication, travel, work or exams. Alarmiq is not a medical device or a safety device.",
          ],
        },
        {
          id: "location",
          title: "Trip and Fajr alarms",
          blocks: [
            "Trip Alarm depends on your phone's location, which can be wrong, late or missing, for example underground. Stay aware of your journey, and never use it while driving.",
            "Fajr times are calculated from your location and the method you choose. They can differ from the times announced where you live. Check with your local mosque or authority if the exact time matters.",
          ],
        },
        {
          id: "voice",
          title: "Voice assistant and insights",
          blocks: [
            "The voice assistant uses artificial intelligence and can misunderstand you. Check the alarm it suggests before relying on it.",
            "Sleep insights and the bedtime calculator give general information from your alarm history and typical sleep cycles. They are not medical advice.",
          ],
        },
        {
          id: "third-party",
          title: "Services from other companies",
          blocks: [
            "Some features use services run by others, including Google, OpenStreetMap, Sentry and, if you turn it on, Meta. We do not control them, and a feature may stop working if they change or are unavailable. Map data is © OpenStreetMap contributors.",
          ],
        },
        {
          id: "privacy",
          title: "Privacy",
          blocks: [
            "The [privacy policy](/privacy) explains what the app stores, what it sends and what choices you have.",
          ],
        },
        {
          id: "your-content",
          title: "Your content and ours",
          blocks: [
            "Your alarm names, sounds, images and videos remain yours. Only use files you have the right to use.",
            "The Alarmiq name, logo and design belong to us or our licensors. Open-source parts of the app are covered by their own licences, and nothing here limits the rights those licences give you.",
          ],
        },
        {
          id: "changes",
          title: "Changes to the app and these terms",
          blocks: [
            "We may add, change or remove features, or stop offering the app. We may also update these terms. The date at the top shows the latest version, and continuing to use the app after a change means you accept it.",
            "You can stop using Alarmiq at any time by uninstalling it.",
          ],
        },
        {
          id: "liability",
          title: "Warranty and liability",
          blocks: [
            "Alarmiq is provided “as is” and “as available”. As far as the law allows, we give no warranty that it will always work, be free of errors or suit a particular purpose.",
            "As far as the law allows, we are not responsible for losses that result from using the app or being unable to use it, including an alarm that did not ring, a missed appointment or a missed stop.",
            "Some countries do not allow these limits. Nothing in these terms takes away rights the law gives you as a consumer, or limits responsibility that cannot legally be limited.",
          ],
        },
        {
          id: "contact",
          title: "Contact",
          blocks: ["Questions about these terms? Write to {email}."],
        },
      ],
    },
    "delete-data": {
      title: "Delete your data",
      description: "How to delete your Alarmiq data on Android and iOS, and how to ask us to delete the rest.",
      updated: "December 28, 2026",
      sections: [
        {
          id: "device",
          title: "Delete the data on your device",
          blocks: [
            "Alarmiq has no accounts. Your alarms, wake-up history and preferences are stored on your device, and you can delete them yourself:",
            [
              "**One alarm:** open the alarm in the app and delete it.",
              "**Wake-up history:** open Sleep insights in the app and choose **Clear data**.",
              "**Messages to support:** in the app's Settings, open **Contact us** and choose **Delete conversation**. This also deletes our copy. Do it before you remove the app.",
              "**Everything, on Android:** open the phone's Settings, then Apps, Alarmiq, Storage, and tap **Clear storage** (some phones say **Clear data**). Uninstalling the app also removes it.",
              "**Everything, on iOS:** touch and hold the Alarmiq icon, then choose Remove App and Delete App.",
            ],
            "If your phone is backed up to Google or iCloud, a copy may remain in that backup until you delete it there.",
          ],
        },
        {
          id: "meta",
          title: "Stop sharing with Meta",
          blocks: [
            "Sharing with Meta is off unless you turned it on. To stop it, open Settings in Alarmiq, find Privacy, and turn off **Share app activity with Meta**. Do this before you delete the app.",
            "For information Meta has already received, use [Meta Accounts Center](https://accountscenter.facebook.com/) or see the [Meta Privacy Policy](https://www.facebook.com/privacy/policy/).",
          ],
        },
        {
          id: "request",
          title: "Ask us to delete data",
          blocks: [
            "To request deletion of data held by the services Alarmiq uses, such as crash reports or support messages, email {email} with the subject “Delete my data”. Tell us whether you use Android or iOS, your device model and roughly when you used the app. Because Alarmiq has no accounts, we may not be able to tell which records are yours without these details.",
            "The [privacy policy](/privacy) explains what is collected and why.",
          ],
        },
      ],
    },
    support: {
      title: "Support",
      description: "Answers about Alarmiq alarms, sounds, trips and privacy, and how to reach us.",
      sections: [
        {
          id: "not-ringing",
          title: "My alarm did not ring, or was too quiet",
          blocks: [
            [
              "Allow notifications for Alarmiq in your phone's settings.",
              "On Android, allow exact alarms and turn off battery optimization for Alarmiq. The alarms screen shows a banner when one of these is missing.",
              "Check the alarm volume in Alarmiq's Settings, and any Focus or Do Not Disturb mode.",
              "Do not force-close the app from the recent apps screen.",
            ],
          ],
        },
        {
          id: "batch",
          title: "How do I set several alarms at once?",
          blocks: [
            "Tap the plus button, choose **Multiple alarms**, then pick a start time, an end time and the number of alarms. The screen lists every time it will ring before you save.",
          ],
        },
        {
          id: "sound",
          title: "Can I use my own ringtone?",
          blocks: [
            "Yes. Open Settings in the app, tap **Ringtone** under Sound & Challenge, and pick an audio file from your phone. The ringtone applies to all your alarms.",
          ],
        },
        {
          id: "trip",
          title: "Why does Trip Alarm need my location all the time?",
          blocks: [
            "So it can ring while the phone is locked in your pocket. It follows your location only while a trip is active.",
          ],
        },
        {
          id: "data",
          title: "Is my data private?",
          blocks: [
            "Your alarms and history are stored on your phone, and there is no account. Some features send data to the services that run them. See the [privacy policy](/privacy), or how to [delete your data](/delete-data).",
          ],
        },
        {
          id: "contact",
          title: "Still stuck?",
          blocks: [
            "In the latest version of the app, open Settings and tap **Contact us**. Our reply arrives in the app. You can also write to {email}. Tell us your phone model, its Android or iOS version, and what you expected to happen.",
          ],
        },
      ],
    },
  },
};
