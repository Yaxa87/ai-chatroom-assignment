import { Ref } from "vue";

/**
 * Simulates an AI typing effect by appending characters one by one.
 * @param text: the full string to be typed.
 * @param ref: a Vue ref that holds the reactive message content.
 * @param speed: delay in milliseconds between characters.
 */
export const simulateTyping = async (
  text: string,
  ref: Ref<string>,
  speed: number = 10
): Promise<void> => {
  ref.value = ""; // Initialize the ref value
  for (let i = 0; i < text.length; i++) {
    ref.value += text.charAt(i); // Update the ref value directly
    await new Promise((resolve) => setTimeout(resolve, speed));
  }
};
