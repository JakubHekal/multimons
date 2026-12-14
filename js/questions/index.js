// Sbírka všech bank otázek. Vizuální otázky (plots.js) se připojí k bankám podle creature id.
const QUESTIONS = window.MMQ;
Object.entries(window.MMQ_PLOT_QUESTIONS || {}).forEach(([cid, arr]) => {
  QUESTIONS[cid] = (QUESTIONS[cid] || []).concat(arr);
});
