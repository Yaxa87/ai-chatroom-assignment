<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { MESSAGE_MOCK_MAP } from "../mock/messages.js";
import { simulateTyping } from "../utils/typingEffect.js";
import { formatMarkdown } from "../utils/formatMarkdown.js";
import { scrollToBottom } from "../utils/scrollToBottom.js";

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

const formatMarkdownContent = (text: string): string => {
  return formatMarkdown(text);
};

// Initialize state and type welcome message
onMounted(async () => {
  const welcomeText = "Welcome to Nitra AI!";
  isTyping.value = true;

  const aiMessage = { role: "assistant", content: "" };
  messages.value.push(aiMessage);

  const aiIndex = messages.value.length - 1;
  const contentRef = ref("");
  const stopWatching = watch(contentRef, (newVal) => {
    messages.value[aiIndex].content = newVal;
  });

  await simulateTyping(welcomeText, contentRef);

  stopWatching();

  isTyping.value = false;
});

// Handlng user input and generating AI response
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

    // Simulate delay before starting the typing animation
    await new Promise((resolve) => setTimeout(resolve, 2500));

    messages.value[aiIndex].content = "";

    // Use typingEffect utility with ref
    // Create a temporary ref to pass to simulateTyping utility
    const contentRef = ref("");

    // Watch that temporary ref and sync it back to the messages array
    const stopWatching = watch(contentRef, (newVal) => {
      messages.value[aiIndex].content = newVal;
    });

    // Run the typing effect
    await simulateTyping(responseData.message.content, contentRef);

    // Clean up the watcher
    stopWatching();

    isTyping.value = false;
  }
};

// Watch for any changes in the messages array and scroll to bottom whenever a new message is added or updated
// 'deep: true' is essential because we are changing properties inside the objects
watch(
  messages,
  async () => {
    await scrollToBottom(scrollContainer.value);
  },
  { deep: true }
);
</script>

<template>
  <q-page class="bg-gray-50">
    <div
      class="fixed-bottom-right q-pa-md column items-end"
      style="z-index: 2000"
    >
      <q-card class="chat-window column no-border-radius shadow-24 q-mb-md">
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

        <q-card-section
          ref="scrollContainer"
          class="col scroll q-pa-lg bg-white"
        >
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
              <q-img
                style="width: 16px; height: 8px"
                src="../assets/logo-nitro.png"
              />
            </q-avatar>

            <div
              :class="[
                'chat-bubble q-pa-md rounded-borders shadow-1',
                msg.role === 'user' ? 'user-bubble' : 'ai-bubble',
              ]"
            >
              <span v-if="msg.content === 'Thinking...'">
                Thinking
                <span class="dot-loader">
                  <span>.</span><span>.</span><span>.</span>
                </span>
              </span>

              <span
                v-else-if="msg.role === 'assistant'"
                v-html="formatMarkdownContent(msg.content)"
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
            <template v-slot:append>
              <q-icon
                name="fas fa-paperclip"
                size="xs"
                color="grey-6"
                class="q-mr-md cursor-pointer"
              />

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

      <q-btn
        rounded
        unelevated
        no-caps
        class="all-pointer-events bg-orange-400 text-white q-px-md"
      >
        <template v-slot:default>
          <q-icon
            name="fas fa-wand-magic-sparkles"
            size="12px"
            class="q-mr-md"
          />
          <span>Ask Nitra AI</span>
        </template>
      </q-btn>
    </div>
  </q-page>
</template>

<style lang="scss" scoped>
.chat-window {
  width: 780px;
  height: 700px;
  max-height: 80vh;
  border-radius: 8px;
  overflow: hidden;
}

.chat-bubble {
  max-width: 80%;
}

.ai-bubble {
  background-color: $gray-0;
}

.fixed-bottom-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.bg-orange-brand {
  background-color: $orange-400;
}

.q-card {
  border-radius: 12px;
}

.border-top {
  border-top: 1px solid $gray-100;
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
