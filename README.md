# zyadelaouad.com

Personal website of Zyad El Aouad. Every push to `main` builds and publishes it (takes a minute or two).

## Write a blog post

1. Open https://app.pagescms.org and sign in with GitHub. The first time, give it access to this repository.
2. Open **Blog posts**, add an entry, write, and save. The post is live once the build finishes.

Turn on **Draft** to hide a post. A post with a future date appears on that day.
Prefer files? Add a `.md` file to `src/posts/`, copying the top part of an existing one.

## Add photos

In the same editor, open **Photos on the About page**. To replace a project drawing with a photo, put the
picture in `src/images/` and set `"photo": "/images/your-picture.jpg"` for that project in `src/_data/projects.json`.

## Turn on comments and the course sign-up list (once, about 10 minutes)

1. Create a free project at https://supabase.com.
2. Go to **Authentication > Users > Add user** and create yourself: elaouadzyad@gmail.com and a new password.
3. Open **SQL Editor**, paste all of `supabase/setup.sql`, and press **Run**.
4. Copy the project URL and the **publishable** key (never the secret key) into `src/_data/comments.json`, then push.

New comments stay hidden until you approve them at https://www.zyadelaouad.com/moderate/.

People who join the early list for the Japanese course appear in Supabase under **Table Editor > early_list**.

## Kanjinaut, Japanese for engineers

The sales page is `/kanjinaut/` and the trainer is `/kanjinaut/app/`. Words live in `src/_data/units.json`:
`w` word, `r` reading, `m` meaning, `x` example, `k` how to read the example, `y` its translation. `level` is `N5` or `N3`. Text of the sales page is in `src/course.njk`.

The reader is `/kanjinaut/read/`. It finds words in pasted text, PDFs and web pages, adds them to the trainer and downloads them for Anki. Everything runs in the visitor's browser. The word finder is `src/js/words.js` and its dictionary is `src/js/dictionary.js`, rebuilt with `tools/build-dictionary.py`.

The dictionary is made from JMdict, the property of the [Electronic Dictionary Research and Development Group](https://www.edrdg.org/), used under the Group's [licence](https://www.edrdg.org/edrdg/licence.html) (CC BY-SA 4.0). Selling is allowed, but the credit on the reader page has to stay.

Prices are in `src/_data/shop.json`. Put your Gumroad product link in `buyUrl` to turn "Join the early list" into a buy button.

## Where things are

| What | Where |
|---|---|
| Text, one file per language | `src/_data/t/` |
| Projects, timeline, photos | `src/_data/*.json` |
| Blog posts | `src/posts/` |
| Pictures | `src/images/` |
| Colours and layout | `src/css/site.css` |
| Satellite physics and drawing | `src/js/attitude.js`, `src/js/stage.js` |

## Run it on your computer

Install Node.js 22, then run `npm install` once and `npm start`. Open http://localhost:8080.

## The Chrome extension

The finished extension is `kanjinaut-chrome.zip`. To try it: extract the zip, open `chrome://extensions`, turn on Developer mode, press Load unpacked and choose the extracted folder. To change it, extract the zip into a folder called `extension/` here. After changing `src/js/words.js`, `src/js/panel.js` or the dictionary, run `sh tools/build-extension.sh`.

The text and images for the Chrome Web Store are in `store/`. To publish an update, raise `version` in `extension/manifest.json`, zip the contents of `extension/` and upload the zip (the first version is `kanjinaut-chrome.zip`). When it's in the store, put its link in `chromeUrl` in `src/_data/shop.json` and the website shows "Add to Chrome".

## Project pages and links

Every project has its own page, for example `https://www.zyadelaouad.com/projects/debris/`.
Projects live in `src/_data/projects.json`. Each one has a `photo` for the project list and `figures`, each with an image and a caption in the five languages. To add an outside link (code, paper, video), add it to that project's `links` list: a `url`, and a `label` in the five languages.

## Publications

The list is in `src/_data/publications.json`. `status` is `out` (presented or published), `review` (submitted) or `next` (in preparation). When a paper is accepted, change its `status`, update `venue`, and add a `link` with the DOI.
