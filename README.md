# Wishlist (iPhone web app)

A personal wishlist that installs on your iPhone home screen, works offline, and keeps everything on your phone.
There are no accounts and no server.

**Files**

| File | What it is |
|---|---|
| `index.html` | The entire app (HTML, CSS, JavaScript, all commented) |
| `manifest.json` | Name, icon and full-screen settings for the home screen |
| `sw.js` | Service worker, which makes the app open offline |
| `icon-180.png`, `icon-192.png`, `icon-512.png` | App icons |
| `README.md` | This guide |

Your app's address will be **https://erickgv14.github.io/wishlist/**. If you name the repo something else, swap that name into every URL below.

---

## Part 1. Put it on GitHub Pages

1. Go to **github.com** and sign in as `erickgv14`.
2. Tap the **+** in the top-right corner and choose **New repository**.
   - Repository name `wishlist`
   - Set it to **Public** (free accounts need a public repo for Pages. Only the code is public. Your wishlist data never leaves your phone.)
   - Leave everything else alone and click **Create repository**.
3. On the empty repo page, click the **uploading an existing file** link.
4. Drag in all six files (`index.html`, `manifest.json`, `sw.js`, and the three `icon-*.png`), plus `README.md` if you want it there. Click **Commit changes**.
5. Go to the repo's **Settings** tab, then **Pages** in the left sidebar.
   - Under **Build and deployment**, set **Source** to **Deploy from a branch**.
   - Set **Branch** to `main` and the folder to `/ (root)`, then click **Save**.
6. Wait 1–2 minutes and refresh the Pages screen. It will show "Your site is live at https://erickgv14.github.io/wishlist/".

### Add it to your home screen

1. On your iPhone, open **Safari** (it has to be Safari) and go to `https://erickgv14.github.io/wishlist/`.
2. Tap **Share**, then **Add to Home Screen**.
3. Make sure **Open as Web App** is turned on, then tap **Add**.
4. Open **Wishlist** from your home screen once while you're online. After that it also works offline.

**Important things to know**

- The home-screen app has **its own storage**, separate from Safari. Always use the icon, not a Safari tab.
- **Deleting the home-screen icon deletes its data.** Export a backup first (Settings → Export backup) and save it to iCloud Drive.
- **Updating the app.** Edit a file on GitHub (click the file, then the pencil icon, then Commit). The app picks up the change in the background and shows it the *next* time you open it. If it seems stuck, change `CACHE_VERSION` in `sw.js` (for example `wishlist-v1` to `wishlist-v2`) and open the app twice.

---

## Part 2. Shortcut A, "Add to Wishlist" (from the Share button)

**How it works.** You tap Share on a product, and the Shortcut collects the name, price, link and photo. It copies everything to your clipboard and shows a notification. Then you open Wishlist and tap **+ → Paste from Shortcut**, and the form is already filled in. Pick a category and tap **Save**.

> Why the clipboard? A Shortcut's "Open URLs" always opens Safari, and Safari can't see the home-screen app's storage. The clipboard is the one thing both can reach. The app still supports `?add=1&name=…` links if you ever use it in a Safari tab.

### One-time setting

**Settings app → Apps → Shortcuts → Advanced → Allow Running Scripts → ON.**
(This is needed for the "Run JavaScript on Web Page" step.)

### Build it

Open **Shortcuts**, tap **+**, and name it **Add to Wishlist**. Tap the **ⓘ** (or the name at the top, then **Details**) and turn on **Show in Share Sheet**. Then tap the **Receive** input at the top of the editor and leave only **Safari web pages** and **URLs** selected.

Add these actions in order. Use the search bar at the bottom to find each one.

**Step 1. Find out what was shared**

1. **Get Type**. Set its input to **Shortcut Input**.
2. **If**. The condition is **Type** · **is** · `Safari web page`.

**Step 2a. From Safari (the most reliable path).** These actions go *inside* the If.

3. **Run JavaScript on Web Page**. Its input should be **Shortcut Input**. Delete the sample code and paste the code from [JavaScript for step 3](#javascript-for-step-3) below.
4. **Get Dictionary from Input**. Its input is **JavaScript Result**.

**Step 2b. From other apps (Amazon app, Nike app, etc.).** These actions go under **Otherwise**.

5. **Get URLs from Input**. Its input is **Shortcut Input**.
6. **Get Item from List**. Set it to **First Item**, from **URLs**.
7. **Set Variable**. Name it `PageURL` and set it to **Item from List**.
8. **Get Contents of URL** with `PageURL`. (Optional, but it helps with picky sites. Tap **Show More**, add a Header with key `User-Agent` and value `Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1`.)
9. **Set Variable**. Name it `HTML` and set it to **Contents of URL**.
10. **Match Text** `og:image"\s+content="([^"]+)` in `HTML`. Turn **Case Sensitive** off.
11. **Get Group from Matched Text**. Set it to **Group At Index** `1`.
12. **Set Variable**. Name it `ImgURL` and set it to **Group**.
13. **Match Text** `og:title"\s+content="([^"]+)` in `HTML`.
14. **Get Group from Matched Text**, **Group At Index** `1`.
15. **Set Variable**. Name it `Title`.
16. **Match Text** `price:amount"\s+content="([0-9.,]+)` in `HTML`.
17. **Get Group from Matched Text**, **Group At Index** `1`.
18. **Set Variable**. Name it `Price`.
19. **Dictionary** with these keys (tap **Add new item** for each one):
    - `wishlist` (Number) = `1`
    - `name` (Text) = `Title`
    - `price` (Text) = `Price`
    - `url` (Text) = `PageURL`
    - `imgUrl` (Text) = `ImgURL`

20. **End If** is already there. Right after it, add **Set Variable**, name it `Item`, and set it to **If Result**.

**Step 3. Ask for a price if none was found**

21. **Get Dictionary Value**. Get the **Value** for key `price` in `Item`.
22. **If** **Dictionary Value** **does not have any value**
23. → **Ask for Input**. Set the type to **Number** and the prompt to `Price? (tap Done to skip)`.
24. → **Set Dictionary Value**. Set `price` to **Provided Input** in `Item`.
25. → **Set Variable** `Item` to **Dictionary**.
26. **End If**

**Step 4. Download and shrink the photo**

27. **Get Dictionary Value**. Get the **Value** for key `imgUrl` in `Item`.
28. **If** **Dictionary Value** **has any value**
29. → **Get Contents of URL** with **Dictionary Value**.
30. → **Resize Image**. Resize **Contents of URL** to Width `800`, Height `Auto Height`.
31. → **Convert Image**. Convert **Resized Image** to **JPEG**. Tap **Show More**, set Quality to about **70%**, and turn **Preserve Metadata** off.
32. → **Base64 Encode** the **Converted Image**. Tap **Show More** and set **Line Breaks** to **None**.
33. → **Set Dictionary Value**. Set `img` to **Base64 Encoded** in `Item`.
34. → **Set Variable** `Item` to **Dictionary**.
35. **End If**

**Step 5. Hand off to the app**

36. **Copy to Clipboard** `Item`
37. **Show Notification**. Title `Copied to Wishlist`, body `Open Wishlist → + → Paste from Shortcut`.

The first time you run it on a site, iOS asks whether the Shortcut may access that website. Tap **Always Allow**.

### JavaScript for step 3

```js
// Runs inside the product page you're looking at in Safari.
// It reads the page's "share preview" tags and product data, then hands them back to Shortcuts.
function meta(sel) {
  const el = document.querySelector(sel);
  return el ? (el.getAttribute('content') || '').trim() : '';
}
let name = meta('meta[property="og:title"]') || meta('meta[name="twitter:title"]') || document.title;
let img = meta('meta[property="og:image"]') || meta('meta[name="twitter:image"]');
let price = meta('meta[property="product:price:amount"]') || meta('meta[property="og:price:amount"]') || meta('meta[itemprop="price"]');
let currency = meta('meta[property="product:price:currency"]') || meta('meta[property="og:price:currency"]') || meta('meta[itemprop="priceCurrency"]');
let store = meta('meta[property="og:site_name"]');

// Many shops also describe the product in JSON-LD (structured data)
try {
  document.querySelectorAll('script[type="application/ld+json"]').forEach(s => {
    const data = JSON.parse(s.textContent);
    [].concat(data['@graph'] || data).forEach(o => {
      if (![].concat(o['@type'] || []).includes('Product')) return;
      if (!name) name = o.name;
      if (!img && o.image) img = [].concat(o.image)[0];
      const offer = [].concat(o.offers || [])[0];
      if (offer) {
        const inner = [].concat(offer.offers || [])[0] || offer;
        if (!price) price = inner.price || offer.lowPrice || (inner.priceSpecification || {}).price || '';
        if (!currency) currency = inner.priceCurrency || offer.priceCurrency || '';
      }
      if (!store && o.brand) store = typeof o.brand === 'string' ? o.brand : o.brand.name;
    });
  });
} catch (e) {}

// Amazon-style fallbacks
if (!img) {
  const im = document.querySelector('#landingImage, #imgBlkFront');
  if (im) img = im.getAttribute('data-old-hires') || im.src;
}
if (!price) {
  const p = document.querySelector('.a-price .a-offscreen, [data-test="product-price"], [itemprop="price"]');
  if (p) price = p.getAttribute('content') || p.textContent;
}

if (img && typeof img === 'object') img = img.url || img.contentUrl || '';
if (img) img = new URL(img, location.href).href;

// Only send fields that have something in them
const out = { wishlist: 1, url: location.href };
if (name) out.name = String(name).trim();
if (price) out.price = String(price).trim();
if (currency) out.currency = currency;
if (img) out.imgUrl = img;
if (store) out.store = String(store).trim();
completion(JSON.stringify(out));
```

---

## Part 3. Shortcut B, "New Wishlist Item" (manual)

Name a new shortcut **New Wishlist Item**. You don't need to turn on the Share Sheet for this one. Add it to your home screen or a widget if you like.

1. **Ask for Input**. Type **Text**, prompt `Item name`.
2. **Set Variable** `Name` to **Provided Input**.
3. **Ask for Input**. Type **Number**, prompt `Price`.
4. **Set Variable** `Price` to **Provided Input**.
5. **List** with these lines: `Clothes`, `Electronics`, `Collectibles`, `Other`. *Keep this list matching your categories in the app.*
6. **Choose from List**. Prompt `Category`.
7. **Set Variable** `Category` to **Chosen Item**.
8. **Choose from Menu**. Prompt `Add a photo?`, with options `Yes` and `No`.
   - Under **Yes**:
     - **Select Photos** (one photo)
     - **Resize Image**. Width `800`, Auto Height.
     - **Convert Image** to **JPEG**, Quality about 70%.
     - **Base64 Encode**. Line Breaks **None**.
     - **Set Variable** `Photo` to **Base64 Encoded**.
   - Leave **No** empty.
9. **End Menu** (already there). Then add a **Dictionary** with:
   - `wishlist` (Number) = `1`
   - `name` = `Name`
   - `price` = `Price`
   - `cat` = `Category`
   - `img` = `Photo`
10. **Copy to Clipboard** **Dictionary**.
11. **Show Notification**. `Open Wishlist → + → Paste from Shortcut`.

---

## What works, what doesn't, and the workarounds

| Situation | What happens | Workaround |
|---|---|---|
| Shortcut can't open the home-screen app directly | iOS has no Shortcuts action that opens a web app | After the notification, tap the Wishlist icon. Keeping it in your Dock makes this quick. |
| First "Paste from Shortcut" | iOS shows a small **Paste** bubble or an "Allow Paste" prompt | Tap it. If paste is blocked, the app opens a box where you long-press and Paste. |
| You copy something else before opening the app | The bundle on the clipboard is replaced | Run the Shortcut again. |
| Photos from your camera roll | Can't go through a URL | Shortcut B's "Add a photo?" step sends it through the clipboard, or use **Library** in the app. |
| Store blocks the "other apps" path (Step 2b) | Some sites block Shortcuts from fetching the page, so the fields come back empty | Open the product in **Safari** and share from there (Step 2a reads the page you already loaded). |
| Typing or pasting an *image URL* in the app | Most stores don't let other sites download their images (a browser rule called CORS), so the app keeps the link and loads the photo from the web | Use the Shortcut (it downloads the photo itself), or screenshot the product and use **Library**. |
| Price in another currency | Totals show each currency separately and, when online, an "≈" total in your home currency using free daily rates. The last rates are saved for offline use. | Turn conversion off in Settings if you'd rather see only separate totals. |
| iOS clearing data | Rare for home-screen apps, but possible | The app reminds you to back up every 14 days. Save the file to iCloud Drive. |

## Link format (for Safari or testing)

```
https://erickgv14.github.io/wishlist/?add=1&name=Air%20Max%2090&price=129.99&cur=USD&url=https%3A%2F%2Fnike.com%2F...&img=https%3A%2F%2F...jpg&cat=Clothes&sub=Shoes&store=Nike
```

All parameters except `add=1` are optional. Category and subcategory match by name, ignoring upper/lower case.

## Ideas for later (not built)

Price-drop tracking, sharing a category list, syncing between devices.
