<script setup lang="ts">
import { ref } from "vue";
// Import mock data
import { MESSAGE_MOCK_MAP } from "../mock/messages.js";

// Define a simple type for the message structure to help with IDE autocompletion
interface MockResponse {
  message: {
    role: string;
    content: string;
    timestamp: string;
  };
}

const chatHistory = ref<{ role: string; content: string }[]>([]);
const userInput = ref("");

const handleSend = async () => {
  // In production this should be sanitized and validated before use
  const query = userInput.value.trim();

  // Cast the imported data to our type for safer access
  const responseData = (MESSAGE_MOCK_MAP as Record<string, MockResponse>)[
    query
  ];

  if (responseData) {
    // Proceed with adding the user message and triggering the typing effect
    chatHistory.value.push({ role: "user", content: query });
    // ... logic for typing effect
  }
};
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

      <q-card-section class="col scroll q-pa-lg bg-white">
        <div class="row justify-end q-mb-xl">
          <div
            class="bg-teal-100 text-gray-900 q-pa-md rounded-borders shadow-1"
            style="max-width: 70%"
          >
            Can you help me compare gloves products from different vendors?
          </div>
        </div>

        <div class="row no-wrap q-mb-md">
          <q-avatar size="28px" class="q-mr-sm bg-teal-700">
            <q-img src="../assets/logo-nitro.png" />
          </q-avatar>
          <div
            class="bg-gray-50 text-gray-900 q-pa-lg rounded-borders shadow-1 full-width"
            style="line-height: 1.6"
          >
            Certainly! Here are some glove products...
          </div>
        </div>
      </q-card-section>

      <q-card-section class="q-pa-md border-top bg-white">
        <q-input
          borderless
          v-model="userInput"
          placeholder="Say something..."
          class="q-px-sm"
        >
          <template v-slot:prepend>
            <q-icon
              name="fas fa-wand-magic-sparkles"
              size="xs"
              color="grey-6"
            />
          </template>
          <template v-slot:append>
            <q-btn round color="teal-700" icon="chevron_right" unelevated />
          </template>
        </q-input>
      </q-card-section>
    </q-card>

    <q-page-sticky position="bottom-right" :offset="[18, 18]">
      <q-btn
        label="Ask Nitra AI"
        icon="fas fa-magic"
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
</style>
