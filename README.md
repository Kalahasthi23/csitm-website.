https://csitm-website.vercel.app/

Plain HTML, CSS and JavaScript. There is no build step: open `index.html`, or upload the folder to Vercel.

## Content still to be added

Every placeholder on the site says "Placeholder" and has a dashed border. To list them all, search the HTML files for `ph-note` and `ph-tag`.

| What | Where |
|---|---|
| Team photo | `about.html`: follow the `TEAM PHOTO` comment near the top |
| Testimonials (3) | `index.html`: search for `TESTIMONIALS` |
| Chairperson's message | `index.html` (short version) and `chairperson-message.html` (full) |
| Profiles of Devika P, Princy Jain and Dhanyashree MV | `about.html` |
| Speakers for the 9th summit and the Doctoral Consortium | `event-spm-summit-9.html`, `event-doctoral-consortium.html` |
| Exact date of Career in Tech | `event-career-in-tech.html` (also on its card in `events.html` and `media.html`) |
| Event photos | event pages whose Photos section shows a placeholder |
| More videos and photo albums | `media.html` |

## Colours

The original colours are unchanged: black, IIMB cream and red. They are set in `:root` at the top of `assets/site.css`.

## Chat with us button

It opens the visitor's email app; it is not a live chat. To replace it with a chat service, delete the block marked `"Chat with us" button` in `assets/site.js` and add the provider's script to the pages.

## Movement

All movement is in the MOTION block at the end of `assets/site.css`, with its script in `assets/site.js` and the page-to-page part in `assets/prefs.js`. Visitors whose device asks for less motion get a still site, complete from the start.
