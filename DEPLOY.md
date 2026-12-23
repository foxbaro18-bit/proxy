# Put the proxy online (no PC or command prompt needed)

Hosting it on Render (free) runs it on their servers 24/7. You get a link like
`https://myproxy-xxxx.onrender.com` that works from any device.

1. Make a free GitHub account (github.com) and a **new empty repository** (name it `myproxy`).
2. Upload this folder to it. Easiest way: on the repo page click **uploading an existing file**
   and drag in everything in this folder **except** `node_modules`.
3. Make a free Render account (render.com) and sign in with GitHub.
4. Click **New > Blueprint**, pick the `myproxy` repo, and click **Apply**.
   (`render.yaml` already has all the settings.)
5. Wait a few minutes. Open the link Render shows you.
6. The password is in Render: your service > **Environment** > `PASSWORD`.
   You can change it there to anything you like.

Notes
- Free Render services go to sleep after ~15 minutes with no visitors, and the first load after
  that takes about 30-60 seconds. Upgrading to a paid plan removes this.
- Bookmarks, history and settings are stored in your browser, so they stay with each device/browser.
- Use the new link in place of `localhost:8080`. Your PC can be off.
