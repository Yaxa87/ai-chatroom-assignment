/**
 * Scrolls a container to the bottom smoothly.
 * @param scrollContainer: container to scroll.
 */
import { nextTick } from "vue";

export const scrollToBottom = async (scrollContainer: any): Promise<void> => {
  try {
    await nextTick(); // Wait for DOM to finish rendering the new text

    window.requestAnimationFrame(() => {
      if (scrollContainer) {
        const el = scrollContainer.$el || scrollContainer;
        el.scrollTo({
          top: el.scrollHeight,
          behavior: "smooth", // adds a smooth scrolling effect
        });
      }
    });
  } catch (error) {
    console.error("Error during scroll to bottom:", error);
  }
};
