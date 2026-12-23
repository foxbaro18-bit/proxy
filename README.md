# Dave O's Center (Ultraviolet + Wisp + Epoxy)

Run locally:   npm install && npm start   -> http://localhost:8080
Password:      PASSWORD=yourpassword npm start   (Windows cmd: set PASSWORD=yourpassword && npm start)

Features: browser-style tabs, address bar with suggestions, DuckDuckGo search by default,
bookmarks + history, side bar, new tab page, games page (links to each game's own site),
apps page, 10 themes, moving background (stars / aurora / off), custom background image,
tab cloaking, about:blank launcher, panic key, optional password, inspect element (best effort).

Shortcuts: Alt+T new tab, Alt+W close tab, Alt+R reload, Alt+L address bar, Alt+Left/Right back/forward.

Needs HTTPS or localhost (service workers). Static hosts (GitHub Pages, Netlify, Vercel) do not work.
Public link without a host:  cloudflared tunnel --url http://localhost:8080
