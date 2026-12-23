<template>
  <modal-window
      open
      v-if="src != null"
      :key="typeof src === 'string' ? src : 'unknown_src'"
      title="PDF Preview"
      modal-class="max-w-6xl w-full"
      content-class="relative min-h-[90vh] max-h-[90vh] md:min-h-[80vh] md:max-h-[80vh]"
      @update:open="() => src = null">
    <template #customTitle="{ closeModal }">
      <div class="flex items-center w-full">
        <div class="ml-12 md:ml-0 w-3/4 md:w-full overflow-ellipsis whitespace-nowrap overflow-hidden">
          <h2 class="text-left text-base font-bold text-zinc-900 dark:text-white">PDF Preview</h2>
          <span class="block truncate text-xs text-zinc-500 dark:text-primary-200">{{ isLoading ? 'Loading…' : pdfName }}</span>
        </div>

        <div class="ml-auto mr-4 flex items-center gap-2 md:mr-12">
          <Button theme="light" @click="downloadDocument" class="h-full" v-tooltip="'Download'" :icon="IconDownload" aria-label="Download PDF" />
          <Button theme="light" v-if="supportsPrinting" @click="() => printDocument()" :disabled="hasError || isLoading" class="flex h-full items-center gap-2" :icon="IconPrint" text="Print" />
        </div>

        <button
            type="button"
            aria-label="Close PDF preview"
            @click="closeModal"
            class="absolute left-2 md:left-[unset] md:right-0 md:bg-zinc-200 md:dark:bg-primary-600 hover:bg-zinc-200 md:hover:bg-zinc-300 dark:hover:bg-primary-600 md:dark:hover:bg-primary-700 rounded-full p-2">
          <icon-back class="block md:hidden text-primary-600 dark:text-white text-lg" />
          <icon-close class="hidden md:block" />
        </button>
      </div>
    </template>

    <template #default>
      <div ref="pdfViewerContainer" style="min-height: inherit; max-height: inherit;" class="max-w-6xl h-full">
        <div v-if="isLoading" class="absolute inset-x-0 top-0 flex h-full w-full items-center justify-center bg-white/70 backdrop-blur-sm dark:bg-primary-900/70">
          <loader class="h-12 w-12" />
        </div>

        <div
            v-if="hasError"
            style="min-height: inherit; max-height: inherit;"
            class="flex h-full w-full flex-col items-center justify-center px-4 text-center text-zinc-500 dark:text-primary-200">
          <icon-failed class="h-14 w-14 text-zinc-300 dark:text-primary-700" aria-hidden="true" />
          <h2 class="mb-1 mt-3 text-lg font-bold text-zinc-900 dark:text-white">Failed to load document</h2>
          <p class="mb-5 text-sm">Something went wrong while rendering this file.</p>
          <div class="flex flex-wrap justify-center gap-2">
            <Button theme="light" size="medium" @click="downloadDocument" class="flex items-center gap-2" :icon="IconDownload" text="Download" />
            <Button as="a" v-if="typeof src == 'string'" :href="src" target="_blank" theme="primary" size="medium" text="Open in New Tab" />
          </div>
        </div>

        <div
            v-show="!hasError"
            style="min-height: inherit; max-height: inherit"
            class="flex h-full w-full flex-col items-center gap-4 overflow-y-auto bg-zinc-100 px-2 py-4 dark:bg-primary-900/60 sm:px-4">
          <canvas v-for="_ in totalPage" ref="pdfViewers" class="pdf-viewer max-w-full rounded-sm bg-white shadow-xl" />
        </div>
      </div>
    </template>
  </modal-window>
</template>

<script lang="ts" setup>
import { getDocument, PDFDocumentProxy, PDFPageProxy, GlobalWorkerOptions } from 'pdfjs-dist';
import pdfJsWorker from 'pdfjs-dist/build/pdf.worker.js?url';

import {ref, computed, onMounted, onBeforeUnmount, markRaw} from 'vue';
import Loader from './Loader.vue';
import ModalWindow from "./ModalWindow.vue";
import IconPrint from '~icons/ion/print';
import IconDownload from '~icons/ion/download-outline';
import IconClose from '~icons/ion/close';
import IconBack from '~icons/ion/chevron-left';
import IconFailed from '~icons/ion/alert-circle-outline';
import Button from './Button.vue';
import appEvents from "../../event";
import debounce from 'debounce';

const props = defineProps({
  defaultPdfName: {
    type: String,
    default: 'unknown'
  }
});

const supportsPrinting = !!appEvents.onPrintPage;
const src = ref<string | Uint8Array | null>(null);
const isLoading = ref<boolean>(true);
const hasError = ref<boolean>(false);
const pdfRegex = /([a-zA-Z0-9_@]+\.pdf)/;
const pdfName = computed(() => {
  if (!src.value || typeof src.value !== 'string' || !pdfRegex.test(src.value)) {
    return props.defaultPdfName + ".pdf";
  }
  return pdfRegex.exec(src.value)![1];
});

async function printDocument() {
  if (!appEvents.onPrintPage || !src.value) return;
  const shouldClose = await appEvents.onPrintPage(
      typeof src.value === 'string'
          ? { url: src.value }
          : { data: src.value }
  );
  if (shouldClose) {
    src.value = null;
  }
}

function downloadDocument() {
  if (!src.value) return;

  if (typeof src.value === 'string') {
    appEvents.onDownloadURL?.({ url: src.value, fileName: pdfName.value });
  } else {
    appEvents.onDownloadURL?.({ data: src.value as Uint8Array, fileName: pdfName.value });
  }

}

function resizeViewers() {
  if (!pdfViewerContainer.value || pages.value.length === 0 || pdfViewers.value.length === 0) return;

  for (let i = 1; i <= totalPage.value; i++) {
    resizeViewer(i);
  }
}

function resizeViewer(pageNumber: number): number {
  if (!pdfViewerContainer.value || pageNumber > pages.value.length || pageNumber > pdfViewers.value.length) return 1;
  const clientWidth = pdfViewerContainer.value.clientWidth;
  const maxContainerWidth = clientWidth >= 1000 ? clientWidth * 0.75 : clientWidth * 0.95;
  const viewport = pages.value[pageNumber - 1].getViewport({
    scale: maxContainerWidth / pages.value[pageNumber - 1].getViewport({ scale: 1 }).width
  });

  pdfViewers.value[pageNumber - 1].width = viewport.width;
  pdfViewers.value[pageNumber - 1].height = viewport.height;

  return viewport.scale;
}

const resizeAndRender = debounce(() => {
  resizeViewers();
  void renderPage(pdfData.value!, currentPage.value);
}, 1500);

// pdf.js
const pdfViewerContainer = ref<HTMLDivElement>();
const pdfViewers = ref<HTMLCanvasElement[]>([]);
const isRendering = ref(false);
const pages = ref<PDFPageProxy[]>([]);
const totalPage = ref(0);
const currentPage = ref(1);
const pdfData = ref<PDFDocumentProxy>();

GlobalWorkerOptions.workerSrc = pdfJsWorker;

async function renderPage(doc: PDFDocumentProxy, pageNumber: number) {
  if (!doc || !pdfViewers.value || pageNumber > totalPage.value) return;

  if (pageNumber > pages.value.length) {
    pages.value.push(markRaw(await doc.getPage(pageNumber)));
  }

  if (!pages.value[pageNumber - 1]) return;

  const scale = resizeViewer(pageNumber);
  isRendering.value = true;

  await pages.value[pageNumber - 1].render({
    canvasContext: pdfViewers.value[pageNumber - 1].getContext('2d')!,
    viewport: pages.value[pageNumber - 1].getViewport({ scale })
  }).promise;

  // queueRenderPage
  await renderPage(doc, pageNumber + 1);
}

async function open(newSrc: string | Uint8Array) {
  if (newSrc === src.value) return;
  src.value = typeof newSrc === 'string' ? newSrc : markRaw(newSrc);

  try {
    hasError.value = false;
    isLoading.value = true;
    totalPage.value = 0;

    const loadingDoc = getDocument(src.value);
    pdfData.value = markRaw(await loadingDoc.promise);
    totalPage.value = pdfData.value.numPages;

    await new Promise(r => setTimeout(r, 250));
    await renderPage(pdfData.value, 1);
  } catch (e) {
    console.trace(e);
    hasError.value = true;
  } finally {
    isLoading.value = false;
    isRendering.value = false;
  }
}

onMounted(() => {
  window.addEventListener('resize', resizeAndRender);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeAndRender);
});

defineExpose({ open })
</script>
