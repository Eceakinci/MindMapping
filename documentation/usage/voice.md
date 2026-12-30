# Voice

**Listen** uses the voices installed on your device, so it depends on your system which languages work. **Settings > Voice** shows the voice found for each language, lets you test and change it, and gives the steps for adding one.

## Add a voice

| System | How to add a voice |
|---|---|
| Windows | Settings > Time & Language > Language (Windows 11: Language & region) > Add a language. Keep **Text-to-speech** ticked, untick **Set as my Windows display language**, then install |
| Mac | System Settings > Accessibility > Read & Speak (older: Spoken Content) > info button next to System voice, choose the language and a voice |
| iPhone, iPad | Settings > Accessibility > Spoken Content (or Read & Speak) > Voices, choose the language and a voice |
| Android | Search the settings for text-to-speech, open the settings of the speech engine > Install voice data. Names differ between phones |
| Linux | Install `speech-dispatcher` and a speech engine such as `espeak-ng` |

Close the browser completely and open it again afterwards. If the voice is still missing, try another browser: not every one finds all voices.

- a voice is a download of the system; the app can't install it for you
- the Windows and Mac steps follow the help pages of Microsoft and Apple; the others are less certain, so a menu name may differ

### Finnish and Icelandic

| | Finnish | Icelandic |
|---|---|---|
| Windows | Heidi, installed as above | none in [Microsoft's list](https://support.microsoft.com/en-us/accessibility/windows/narrator/appendix-a-supported-languages-and-voices) |
| Edge, online voices | Harri, Noora | Guðrún, Gunnar |
| Other systems | not checked | not checked |

For Icelandic on Windows, use Edge and switch online voices on.

## Online voices

Online voices are off at first. They need no setup, but the browser sends every text it reads to a server. Not every browser has them.

- why they are off: everything else in the app stays on your device, so sending text away is your decision
- with online voices on, a voice of your device is still used first, unless you pick another one

## When it stays silent

| What you see | Reason | What to do |
|---|---|---|
| "No voice" when you press Listen | the device has no voice for the language | [add one](#add-a-voice), or allow online voices |
| "The voice didn't play" | the voice is not fully installed, or an online voice has no connection | test it in **Settings > Voice**, try another one |
| The voice is installed, but not listed | the browser hasn't read the list again, or doesn't find it | close the browser completely; then try another browser |
| Nothing at all, no message | sound is off | check the volume of the device and the browser tab |

The steps shown in the app are in `src/data/ui.ts`, the speaking in `src/utils/speech.ts`.

## Changes

- 2026-12-30 — voices for Finnish and Icelandic
- 2026-12-30 — taken over from the project README; causes of silence added
