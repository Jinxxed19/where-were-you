# Collecting players' answers in a Google Sheet

Players who choose "Play and share my answers" send their session to a Google Sheet you own. Players who choose "Play without sharing" send nothing. If `config.js` has no address, the game never asks and never sends anything.

You do this once. It takes about 5 minutes.

## 1. Make the sheet and paste the script

1. Go to sheets.google.com and create a blank spreadsheet. Name it something like *Where Were You? data*.
2. In the menu, open **Extensions → Apps Script**.
3. Delete the code that is there, and paste everything from `data-collection/Code.gs`.
4. Click **Save** (the disk icon).

## 2. Publish it as a web app

1. Click **Deploy → New deployment**.
2. Click the gear next to "Select type" and choose **Web app**.
3. Set **Execute as: Me** and **Who has access: Anyone**.
4. Click **Deploy**. Google will ask you to allow access to your sheet and Drive. Allow it (it may warn that the app is unverified; choose *Advanced → Go to project* — it's your own script).
5. Copy the **Web app URL**. It ends in `/exec`.

## 3. Connect the game

Open `config.js` and paste the URL between the quotes:

```js
window.WWY_DATA_URL = 'https://script.google.com/macros/s/AKfy.../exec';
```

Commit the change to GitHub. From now on, shared sessions appear in the **Sessions** tab of your sheet.

## What you get

One row per player, updated as they go, so you can see where people drop off.

| Column | What it is |
| --- | --- |
| `sid` | A random code for the session. Not linked to the person |
| `status` | How far they got: `left early`, `stopped`, `scene done`, `reflected`, `completed`, `feedback` |
| `lastStep` | The last screen they were on |
| `durationS` | Seconds spent, not counting pauses |
| `lang`, `tz`, `device`, `screen` | Browser language, time zone, touch or desktop, screen size |
| `SAM-0/1/2_pleasant`, `_excited`, `_inControl` | The three ratings before, after the scene, and after reflecting (1 to 9) |
| `C0_code` … `C4f_code`, `_rt_s` | Each answer (C = full, B = short, D = pushing back) and how long they took |
| `markedExchange`, `thoughts`, `beliefBefore`, `beliefAfter`, `urge`, `emotion`, `intensity`, `logbookGuess`, `elsewhere` | Their reflection answers |
| `takeaway`, `rating` | What they will take away, and how worthwhile it was (1 to 5) |
| `voiceNote` | A link to their voice note in the Drive folder *Where Were You - voice notes*, if they recorded one |
| `fullLog` | Everything, as JSON, for deeper analysis |

To analyse, use **File → Download → CSV** or work in the sheet directly.

## Good practice

- Only you can see the sheet and the voice notes unless you share them.
- Voice notes can identify a person. Keep the folder private and delete notes you no longer need.
- If your institute needs ethics approval for collecting data from the public, get it before you publish the link.
- If you change `Code.gs` later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.
