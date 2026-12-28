// Runs in the page: true when a reader can see anything. Text counts, and so does
// any element with a size, so a page of images only is seen too. It must stay
// self-contained: Playwright sends its source to the browser.
export const showsSomething = () => {
  const hasBox = element => {
    const rect = element.getBoundingClientRect();
    return (rect.width > 0 && rect.height > 0 && element.checkVisibility({ visibilityProperty: true })) ||
      [...element.children, ...(element.shadowRoot?.children ?? [])].some(hasBox);
  };
  return document.body.innerText.trim() !== "" || [...document.body.children].some(hasBox);
};
