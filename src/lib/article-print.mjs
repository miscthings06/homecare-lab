/** Temporarily expose evidence and answers while printing, then restore reading state. */
export function createArticlePrintController(article) {
  let saved = null;
  return {
    prepare() {
      if (saved) return;
      saved = Array.from(article.querySelectorAll('details')).map(element => ({ element, open: element.open }));
      for (const { element } of saved) element.open = true;
    },
    restore() {
      if (!saved) return;
      for (const { element, open } of saved) element.open = open;
      saved = null;
    },
  };
}
