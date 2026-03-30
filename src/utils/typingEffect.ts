/**
 * Simulates an AI typing effect by appending characters one by one.
 * @param text: the full string to be typed.
 * @param callback: function that updates the reactive message content in the Vue component.
 * @param speed: delay in milliseconds between characters.
 */
export const simulateTyping = async (
  text: string,
  callback: (currentText: string) => void,
  speed: number = 10
): Promise<void> => {
  let displayedText = "";
  for (let i = 0; i < text.length; i++) {
    displayedText += text.charAt(i);
    callback(displayedText); // Send the updated string back to the component
    await new Promise((resolve) => setTimeout(resolve, speed));
  }
};
