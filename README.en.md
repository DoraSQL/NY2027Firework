[繁體中文](README.md) ｜ **English**

# 🎇 Rooftop New Year's Eve Party | 2026 → 2027 Live Fireworks Wall

Stand on a virtual rooftop and count down with the whole world. Follow live countdowns for eight New Year's Eve locations, switch between night views of their landmarks, set off your own fireworks, watch live streams, and send your 2027 wish into the night sky on a sky lantern.

**👉 Live site: <https://dorasql.github.io/NY2027Firework/>**

Built with plain HTML, CSS and JavaScript. No packages to install, no API key needed.

💫 If this little thing makes waiting for the New Year's countdown a bit more fun, that's good enough for me XD

> **Language note:** The site itself is in Traditional Chinese. This page gives the original button labels in brackets so you can find them.

## ✨ Features

- **Eight night scenes**: Every location has its own full-screen original night view. In Tamsui, Lake Kawaguchi, Dubai, London and Sydney, the water reflects the fireworks in real time.
- **Eight live countdowns**: See the local time, the date and how long is left until 2027. For the last 10 seconds, the page switches to fireworks-only mode by itself, leaving just the night view, the fireworks and a big countdown.
- **Realistic fireworks**: Chrysanthemum, peony, golden willow, brocade crown, palm tree, Saturn ring and crossette shells, all with air resistance, spark trails and smoke. The number of sparks drops automatically if a phone can't keep up.
- **Interactive fireworks**: Click or tap anywhere in the sky to launch one, or press "Preview the New Year's fireworks show" (預覽跨年煙火秀) to watch the full show early.
- **Live stream mode**: Watch YouTube live streams inside the page. If a camera can't connect, freezes or drops out, the page moves on to the next one.
- **Fireworks-only mode**: Hide every button and just enjoy the view. Move the mouse or touch the screen to bring up "Show menu" (顯示選單).
- **New York ball drop**: The crystal ball slides slowly down its pole during the final minute.
- **New Year relay map**: Watch the midnight line move across a world map, and click a light to jump to that location.
- **Sky lantern wishing wall**: Write a name and a wish, then let a lantern go.
- **Sound effects**: Fireworks and cheering are generated live in your browser. Sound is off until you turn it on.

Works on phones, tablets and computers, with support for keyboard control and your system's "reduce motion" setting.

## 🎨 Design and Polish

- **Lifelike fireworks and reflections**: I first studied how real fireworks burst, slow down and fall, and how ripples stretch and break up reflections, then tuned the firework paths and the light on the water.
- **Each location tuned separately**: All eight locations have their own night view, with fireworks positioned to suit each picture. The five scenes with water are also aligned to the waterline.
- **Live stream display**: The video window scales to your screen, and the full-screen button still works while ads are playing.
- **Simpler on mobile**: The layout was rearranged, the main buttons were enlarged, and most emoji were replaced with a matching set of line icons.

### 🤝 How It Was Made

AI helped with research, the night scene images and the code. I set the direction, reviewed the visuals and asked for changes, repeating the process until it was done.

## 🌏 The Eight Locations

In the order they reach the New Year. "Taiwan time" is UTC+8.

| Location | Time zone | New Year in Taiwan time | Built-in cameras (start times in Taiwan time) |
| --- | --- | --- | --- |
| Sydney | UTC+11 | Dec 31, 21:00 | ABC midnight fireworks (Dec 31, 20:55), WebcamSydney 24-hour camera |
| Lake Kawaguchi, Yamanashi | UTC+9 | Dec 31, 23:00 | Two 24-hour cameras from Lake Kawaguchi cable TV |
| Taipei 101 | UTC+8 | Jan 1, 00:00 | Taipei tourism 24-hour live cameras: Xiangshan and Dadaocheng |
| E-DA World, Kaohsiung | UTC+8 | Jan 1, 00:00 | FTV News (Dec 31, 23:50), official E-DA channel |
| Tamsui and Bali | UTC+8 | Jan 1, 00:00 | Mirror News (Dec 31, 20:27), Tamsui Ferry Pier live camera |
| Dubai | UTC+4 | Jan 1, 04:00 | Official Emaar live stream (Jan 1, 01:00) |
| London | UTC+0 | Jan 1, 08:00 | London fireworks stream (Jan 1, 04:00), Sky News (Dec 31, 14:30), Livestream Events |
| Times Square, New York | UTC−5 | Jan 1, 13:00 | EarthCam New Year's Eve stream (Jan 1, 07:00), two 24-hour Times Square cameras |

> **The Tamsui and Bali fireworks are not at midnight:** They start at 20:27 on Dec 31 and last 13 minutes 14 seconds. The page counts down to the fireworks first, then goes back to counting down to the New Year.

> This page is only for the New Year atmosphere and countdown. For whether fireworks will go ahead, actual times and traffic controls, please check the organizers' announcements.

## 📺 How to Watch a Live Stream

1. Choose a location and press "Watch live" (看現場直播).
2. Streams start muted. Press "🔈 Turn on stream sound" (開直播聲音) to hear them.
3. For a bigger picture, press "Full screen" (全螢幕). It works during ads too, and changing cameras won't kick you out. Press Esc or "Exit full screen" (離開全螢幕) to go back.
4. That's all. The page connects by itself once a channel goes live. To watch something else, press "Paste link" (貼網址) and paste a YouTube live link. You can paste several at once, separated by spaces: the first is the main camera and the rest are backups.

Good to know:

- Whether a built-in camera starts on time, what it shows and whether you can watch it in your region are up to the channel.
- Live streams usually run 10–40 seconds behind real time, so go by the clock on the page for the countdown.
- When you see the "LIVE" label, the stream really is playing.

### 🔄 When a Stream Has Trouble, the Page Handles It

Like a backup generator that starts when the power goes out, the page moves to the next camera when one fails, and the countdown keeps going.

| What happens | What the page does |
| --- | --- |
| Still connecting | Plays a small fireworks animation, which disappears as soon as an ad or the stream shows up. |
| Slow network, no picture | After 7 seconds without a picture, shows a "network is a bit slow" message. After about 20 seconds with no activity at all, switches to the next camera. Waits a little longer on slow connections or in data-saver mode. |
| YouTube plays an ad first | Shows "Ad playing" (廣告中) and waits for it to finish instead of mistaking it for a slow network. If you see "Skip", you can press it. |
| Drops out or freezes midway | Switches cameras after more than 15 seconds of buffering, or about 12 seconds of a frozen picture. |
| No camera can connect | Shows a card explaining why each camera failed and tries again every 60 seconds until one connects. You can also look for a stream on YouTube or go back to the fireworks sky. |
| The official stream hasn't started | The card shows the approximate start time and the page keeps retrying, every 20 seconds when the fireworks are close. |
| Watching a backup camera | Checks the main camera again after its scheduled start, and at 30 and 8 minutes before the fireworks. If you chose the camera yourself, it leaves your choice alone. |
| The camera was changed | If you had turned the sound on, it comes back automatically. If the browser doesn't allow that, the stream plays muted first. |
| Your internet drops | Keeps the video window and shows a message that you're offline but the countdown is still running. Reconnects to the same camera when you're back online. |

You can also switch cameras yourself. When a location has more than one, a row of buttons above the video shows each camera's status: playing (播放中), connecting (連線中), can't connect (連不上), not live yet (未開播) or backup (備用). Click one to switch.

## 💻 Open It on Your Own Computer

Download this project and open `index.html` in a browser.

When the file is opened directly, YouTube often refuses to play inside the page (error 153). To test live streams on your computer, use a local server:

```bash
python -m http.server 8000
```

Then go to `http://localhost:8000` in your browser.

## ⏰ New Year Time Machine

No need to wait for Dec 31. Add `?now=time#location-code` to the end of the URL to pretend it's that moment. Times are in UTC, which is Taiwan time minus 8 hours.

| What you want to see | Add to the URL |
| --- | --- |
| Last 15 seconds at Taipei 101 | `?now=2026-12-31T15:59:45Z#taipei` |
| Last 15 seconds in Sydney | `?now=2026-12-31T12:59:45Z#sydney` |
| Last 15 seconds at Lake Kawaguchi | `?now=2026-12-31T14:59:45Z#kawaguchiko` |
| Last 20 seconds of the New York ball drop | `?now=2027-01-01T04:59:40Z#newyork` |

Location codes: `taipei`, `kaohsiung`, `tamsui`, `newyork`, `kawaguchiko`, `dubai`, `london`, `sydney`

## 📁 Files

```text
NY2027Firework/
├── index.html   Page structure
├── style.css    Look, animations, mobile layout
├── app.js       Countdown, map, fireworks, sound, live streams, wishing wall
├── assets/scenes/   Eight night scenes and the New York crystal ball
├── landmarks-art.js  Older hand-drawn landmarks, not currently used
├── README.md    Chinese README
├── README.en.md  This page
└── LICENSE      License terms
```

To change the content, look for these in `app.js`:

- `CITIES`: location names, time zones, descriptions and colors
- `SCENES`: each location's night view, waterline and reflection area
- `LIVE_SOURCES`: each location's built-in live channels and start time notes
- `fireworks`: start and end times for locations whose fireworks are not at midnight

## 🔒 Data and Privacy

- Your wishes, name, volume setting and any live stream links you paste are stored only in your own browser (localStorage). They are never uploaded and nobody else can see them. Clearing your browser data removes them.
- Opening a live stream connects to YouTube, and YouTube's privacy policy applies.

## 📄 License

This project is released under the [MIT License](LICENSE).

😺 If you find this project helpful, feel free to leave a ⭐ Star!
