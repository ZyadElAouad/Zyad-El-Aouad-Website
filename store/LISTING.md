# Chrome Web Store listing

Everything to copy into the Developer Dashboard. The images are in this folder.

## Name
Kanjinaut: read technical Japanese

## Summary
See what technical Japanese words mean on any page or PDF, save the ones you need, and make flashcards for Anki.

## Description
Reading a Japanese blog post, manual, paper or datasheet? Kanjinaut underlines the technical words on the page. Point at one to see its reading and meaning, and save it with one click.

How it works
1. Open a Japanese page or PDF and click the Kanjinaut icon, or press Alt+G.
2. Point at an underlined word to see what it means.
3. Save the words you want to learn. Each one keeps its sentence and a link to the page.
4. Practise them in the free Kanjinaut trainer, or download them for Anki.

Good to know
- Shows technical words first. Switch to all words whenever you like.
- Press "I know it" and a word stops being underlined.
- Handles conjugated verbs: 用いて shows 用いる.
- Reads PDFs with selectable text. Scanned PDFs don't work yet.
- Works inside your browser. The pages you read aren't sent anywhere.
- Free, no account, no ads.

Words are found automatically, so a few will be wrong. Meanings come from JMdict, the property of the Electronic Dictionary Research and Development Group, used under the Group's licence.

Made by Zyad El Aouad, an aerospace engineering student with JLPT N1.

## Category
Education

## Language
English

## Images
- Store icon: `../extension/icons/128.png`
- Screenshots: `screenshot-1.png`, `screenshot-2.png`, `screenshot-3.png`
- Small promo tile: `promo-440x280.png`

## Links
- Website: https://www.zyadelaouad.com/kanjinaut.html
- Privacy policy: https://www.zyadelaouad.com/kanjinaut-privacy.html

# Privacy tab

**Single purpose:** Helps people read technical Japanese by showing what words on the current page mean and saving them as flashcards.

**activeTab:** Reads the text of the page the user is on, only after they click Kanjinaut, so it can find the Japanese words in it.

**scripting:** Adds the underlines and the meaning card to that page.

**sidePanel:** Shows the list of words and the saved words beside the page.

**storage:** Keeps the user's saved words and known words on their device.

**contextMenus:** Adds "Read with Kanjinaut" to the right-click menu.

**Remote code:** No. All code is inside the package.

**Data use:** The extension handles website content (the text of the page) on the user's device only. It isn't sent to the developer or anyone else. Read each question in the dashboard and answer it against this.
