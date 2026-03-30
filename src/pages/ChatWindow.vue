<script setup lang="ts">
import { ref, onMounted, watch, nextTick } from "vue";
import { marked } from "marked";
import { MESSAGE_MOCK_MAP } from "../mock/messages.js";
import { simulateTyping } from "../utils/typingEffect.js";

// Define a simple type for the message structure to help with IDE autocompletion
interface MockResponse {
  message: {
    role: string;
    content: string;
    timestamp: string;
  };
}

const userInput = ref("");
const messages = ref([]);
const isTyping = ref(false);
const scrollContainer = ref<HTMLElement | null>(null); // Ref for the DOM element

// Configuring marked for strict security (preventing script injection)
// NOTE: in production we would need to include a robust sanitizer for marked input
marked.setOptions({
  gfm: true, // GitHub Flavored Markdown (good for tables/lists)
  breaks: true, // Convert \n to <br>
});

// This function takes raw markdown and returns processed HTML
const formatMarkdown = (text: string): string => {
  if (!text) return "";

  try {
    // Generate the raw HTML from the Markdown string
    const rawHtml = marked(text) as string;

    return rawHtml;
  } catch (error) {
    console.error("Markdown rendering error:", error);
    return text; // Fallback to plain text on error
  }
};

// initialize state
onMounted(async () => {
  const welcomeText = "Welcome to Nitra AI!";

  isTyping.value = true;

  // 1. Create the placeholder for the AI welcome
  const aiIndex = messages.value.push({ role: "assistant", content: "" }) - 1;

  // 2. Use the utility to "type" the welcome
  await simulateTyping(welcomeText, (updatedText) => {
    messages.value[aiIndex].content = updatedText;
  });

  isTyping.value = false;
});

// AI typing simulation code
const handleSendMessage = async () => {
  const query = userInput.value.trim();
  if (!query || isTyping.value) return;

  // Add User Message
  messages.value.push({ role: "user", content: query });
  userInput.value = "";

  // Search Mock Data
  const responseData = (MESSAGE_MOCK_MAP as Record<string, MockResponse>)[
    query
  ];

  if (responseData) {
    isTyping.value = true;

    const aiIndex =
      messages.value.push({ role: "assistant", content: "Thinking..." }) - 1;

    // delay before starting the typing animation
    await new Promise((resolve) => setTimeout(resolve, 1500));

    messages.value[aiIndex].content = "";

    // Use typingEffect utility
    // We pass a function that updates aiMsg.content every time a new letter is "typed"
    await simulateTyping(responseData.message.content, (updatedText) => {
      // Use requestAnimationFrame to sync with the browser's refresh rate
      window.requestAnimationFrame(() => {
        messages.value[aiIndex].content = updatedText;
      });
    });

    isTyping.value = false;
  }
};

// auto-scroll function
// NOTE: in production this would have to be throttled for performance if there is a lot of messages
const scrollToBottom = async () => {
  await nextTick(); // Wait for DOM to finish rendering the new text
  if (scrollContainer.value) {
    const el = scrollContainer.value; // Directly use the HTMLElement reference
    el.scrollTop = el.scrollHeight;
  }
};

// Watch for any changes in the messages array
// 'deep: true' is essential because we are changing properties inside the objects
watch(
  messages,
  () => {
    scrollToBottom();
  },
  { deep: true }
);
</script>

<template>
  <q-page class="bg-gray-50 flex flex-center">
    <q-card
      class="column full-width no-border-radius"
      style="max-width: 800px; height: 95vh"
    >
      <q-card-section class="bg-teal-700 text-white q-pa-md">
        <div class="row items-center justify-between">
          <div class="row items-center">
            <q-img
              src="../assets/logo-nitro.png"
              style="width: 30px"
              class="q-mr-sm"
            />
            <div class="text-h6 text-weight-bold">Nitra AI</div>
            <q-icon
              name="fas fa-wand-magic-sparkles"
              size="xs"
              class="q-ml-sm"
            />
          </div>
          <q-btn flat round icon="fas fa-xmark" size="sm" />
        </div>
        <div class="text-subtitle2 q-mt-xs text-grey-3">
          Hi there, How can we help?
        </div>
      </q-card-section>

      <q-card-section ref="scrollContainer" class="col scroll q-pa-lg bg-white">
        <div
          v-for="(msg, index) in messages"
          :key="index"
          :class="
            msg.role === 'user'
              ? 'row justify-end q-mb-md'
              : 'row no-wrap q-mb-md'
          "
        >
          <q-avatar
            v-if="msg.role === 'assistant'"
            size="28px"
            class="q-mr-sm bg-teal-700"
          >
            <img src="../assets/logo-nitro.png" />
          </q-avatar>

          <div
            :class="[
              'chat-bubble q-pa-md rounded-borders shadow-1',
              msg.role === 'user' ? 'user-bubble' : 'ai-bubble',
            ]"
          >
            <span v-if="msg.content === 'Thinking...'">
              Thinking<span class="dot-loader"
                ><span>.</span><span>.</span><span>.</span></span
              >
            </span>

            <span
              v-else-if="msg.role === 'assistant'"
              v-html="formatMarkdown(msg.content)"
              class="markdown-content"
            >
            </span>

            <span v-else>
              {{ msg.content }}
            </span>
          </div>
        </div>

        <div
          v-if="isTyping && !messages[messages.length - 1]?.content"
          class="text-caption text-italic q-ml-xl text-grey-6"
        >
          Nitra AI is typing...
        </div>
      </q-card-section>

      <q-card-section class="q-pa-md border-top bg-white">
        <q-input
          borderless
          v-model="userInput"
          placeholder="Say something..."
          class="q-px-sm"
          :disable="isTyping"
          @keyup.enter="handleSendMessage"
        >
          <template v-slot:prepend>
            <q-icon name="fas fa-paperclip" size="xs" color="grey-6" />
          </template>
          <template v-slot:append>
            <q-btn
              round
              color="teal-700"
              icon="chevron_right"
              unelevated
              :disable="!userInput.trim() || isTyping"
              @click="handleSendMessage"
            />
          </template>
        </q-input>
      </q-card-section>
    </q-card>

    <q-page-sticky position="bottom-right" :offset="[18, 18]">
      <q-btn
        label="Ask Nitra AI"
        icon="fas fa-wand-magic-sparkles"
        color="orange-500"
        rounded
        class="q-px-md"
      />
    </q-page-sticky>
  </q-page>
</template>

<style lang="scss">
.rounded-borders {
  border-radius: 12px;
}
.border-top {
  border-top: 1px solid #eeeeee;
}
.bg-teal-700 {
  background-color: #3a7679 !important;
}
.bg-teal-100 {
  background-color: #d1e7e8 !important;
}
.bg-gray-50 {
  background-color: #f9fafb !important;
}

// dot pulsing animation for "Thinking..." message
.dot-loader {
  display: inline-block;
  margin-left: 2px;

  span {
    display: inline-block;
    animation: fadePulse 1.5s infinite both;

    &:nth-child(2) {
      animation-delay: 0.2s;
    }
    &:nth-child(3) {
      animation-delay: 0.4s;
    }
  }
}

@keyframes fadePulse {
  0%,
  100% {
    opacity: 0.2;
  }
  50% {
    opacity: 1;
  }
}
</style>
