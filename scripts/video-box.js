/* The website video player block. Muted autoplay while it is on screen (not when reduced motion is on), paused when
   scrolled away, with a sound button. Behaviour: scripts/site-apple.js (initVideos); styles: scripts/site-apple.css (.vid). */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
module.exports = function vidBox({ up = '', file, small, poster, label, caption }) {
  return `<figure class="vid" data-vid><div class="vid__stage"><video class="vid__v" muted loop playsinline preload="none" poster="${up}assets/video/${poster}" aria-label="${esc(label)}">` +
    (small ? `<source src="${up}assets/video/${small}" media="(max-width:700px)" type="video/mp4">` : '') +
    `<source src="${up}assets/video/${file}" type="video/mp4">Your browser cannot play this video. <a href="${up}assets/video/${file}">Download it</a>.</video>` +
    `<div class="vid__bar"><button class="vid__pp" type="button" aria-label="Pause video">❚❚</button><button class="vid__mu" type="button" aria-pressed="false" aria-label="Turn sound on">🔇 Tap for sound</button></div></div>` +
    (caption ? `<figcaption class="vid__cap">${esc(caption)}</figcaption>` : '') + `</figure>`;
};
