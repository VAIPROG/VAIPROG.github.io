import { onUnmounted, ref } from 'vue';

export function useAddressCopy() {
  const message = ref('');
  let timer = 0;
  let current = 0;
  async function copy(value: string, success: string, fallback: string) {
    const id = ++current;
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(value);
      if (id === current) message.value = success;
    } catch {
      if (id !== current) return;
      window.prompt(fallback, value);
    }
    if (id === current)
      timer = window.setTimeout(() => {
        message.value = '';
      }, 2100);
  }
  onUnmounted(() => {
    current++;
    clearTimeout(timer);
  });
  return { message, copy };
}
