# Publishing the new Striv TV app on Roku

This replaces the current Striv TV channel as an **update**, so everyone who already
has it gets the new version automatically. Allow about an hour of your time, plus
Roku's review, which usually takes a few days.

## What you need before you start

- [ ] **The Roku developer account that owns the current Striv TV channel**
      (developer.roku.com). If someone else at Striv set it up, ask them to add you
      as a user, or to sign in for these steps.
- [ ] **The channel's signing key.** The update must be signed with the same key
      as the current version: the old `.pkg` file plus its password, or the
      `genkey` output from when it was first made. *If nobody has it, stop here and
      contact Roku developer support with the account details. Without it, the only
      option is publishing as a brand-new channel, and current viewers would have
      to add it again.*
- [ ] **A Roku device** on the same Wi-Fi as your computer (any recent model).
- [ ] The files in this folder: `striv-tv-roku.zip` and everything in `store/`.

## Step 1: Turn on Developer Mode on the Roku

1. With the remote, press **Home ×3, Up ×2, Right, Left, Right, Left, Right**.
2. Write down the IP address it shows (like `192.168.1.40`).
3. Choose **Enable installer and restart**, accept the agreement, and set a
   developer password. The Roku restarts.

## Step 2: Install and test the app (sideload)

1. On your computer, open `http://<roku-ip>` and sign in as **rokudev** with the
   password from step 1.
2. Click **Upload**, choose `striv-tv-roku.zip`, then **Install**. The app opens on the TV.
3. Test it with the remote. Use this checklist, which matches what Roku's reviewers check:
   - [ ] It opens within a few seconds and shows Home (it should never sit on a blank screen)
   - [ ] Up/Down/Left/Right/OK/Back work on every screen; **Back on Home exits the app**
   - [ ] A replay plays, with pause/rewind/fast-forward; Back stops it
   - [ ] A live stream plays during a game (or shows "isn't live right now" when nothing's on)
   - [ ] The Schedule, Schools and Search tabs work, and the event pop-up opens and closes
   - [ ] Nothing looks cut off or misaligned
4. If anything is wrong, send me a photo of the TV, or the log from
   `telnet <roku-ip> 8085`, and I'll fix it. Then re-upload the new zip.

## Step 3: Sign the package with the Striv TV key

1. **Rekey the Roku** with the existing channel's key: open `http://<roku-ip>`,
   go to **Utilities → Rekey** (on some models, the "Packager / Rekey" link).
   Upload the old signed `.pkg` and enter its password. The Roku now holds the
   Striv TV signing key.
2. With the new app installed (step 2), open **Packager** (`http://<roku-ip>/plugin_package`).
   Enter an app name like `Striv TV 2.1` and the **same password**, then click **Package**.
3. Download the `.pkg` file it creates. That's what you upload to Roku.

## Step 4: Upload the update in the Developer Dashboard

1. Go to **developer.roku.com** → **Manage my apps** (or "My Channels") → **Striv TV**.
2. **Package Upload**: upload the `.pkg` from step 3.
3. **Store info**: replace the listing using `store/DESCRIPTION.md`:
   - short and long description (copy-paste)
   - channel poster: `store/poster/striv-tv-poster-540x405.png`
   - screenshots: the 6 files in `store/screenshots/` (or the JPGs in `jpg/`)
   - category: Sports
4. **Static Analysis**: the dashboard checks the code automatically after upload.
   Copy any errors or warnings here and I'll fix them.
5. Optional but recommended: use **Beta / Preview** (if your dashboard shows it) to
   send a test link to a few people with Rokus before going public.

## Step 5: Submit for certification

1. Click **Schedule publishing / Submit for review**.
2. Roku tests the app (usually a few days). If they reject it, they say why. Paste
   the report here and I'll make the fixes.
3. Once approved, it goes live as an update. Existing viewers get it automatically.

## Before you submit: things to double-check

- **Privacy policy link**: the listing must link to one. Use https://striv.tv/privacy-policy/
- **Support contact**: an email or page for viewers (https://striv.tv/support/).
- **Sharper logo art** (optional): the poster and icons use the 260-px Striv logo.
  If you have a vector (SVG) logo, I can re-render them crisper.
- **Screenshots**: Roku wants them to match the real app. After testing on the TV in
  step 2, you can take real ones from `http://<roku-ip>` → **Utilities → Screenshot**.

## Things only you can do

I can't sign in to the Roku developer account, enter passwords, or click submit for
you. Those stay with you. I can prepare and fix everything else, and read anything
the dashboard or Roku's reviewers send back.
