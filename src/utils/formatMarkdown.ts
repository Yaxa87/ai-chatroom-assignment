/**
 * Converts a Markdown string into HTML.
 * @param text: Markdown string to format.
 * @returns formatted HTML string.
 */
import { marked } from "marked";

// Configuring Marked options
// NOTE: in production we would need to include a robust sanitizer for Marked input
marked.setOptions({
  gfm: true, // GitHub Flavored Markdown (good for tables/lists)
  breaks: true, // Convert \n to <br>
});

export const formatMarkdown = (text: string): string => {
  if (!text) return "";

  try {
    // Generate raw HTML from the Markdown string
    const rawHtml = marked(text) as string;
    return rawHtml;
  } catch (error) {
    console.error("Markdown rendering error:", error);
    return text; // Fallback to plain text on error
  }
};
