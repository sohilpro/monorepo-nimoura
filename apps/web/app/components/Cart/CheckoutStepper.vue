<template>
  <nav
    dir="rtl"
    class="surface-card mb-5 px-3 py-3.5 xs:px-4 sm:px-6 sm:py-5"
    aria-label="مراحل خرید"
  >
    <ol class="grid grid-cols-3 gap-1.5 xs:gap-2 sm:flex sm:items-center sm:gap-3">
      <li
        v-for="(step, index) in steps"
        :key="step.key"
        class="relative flex min-w-0 flex-col items-center gap-1.5 text-center sm:flex-1 sm:flex-row sm:items-center sm:gap-3 sm:text-right"
      >
        <button
          type="button"
          class="relative z-10 flex min-w-0 flex-col items-center gap-1.5 rounded-xl text-center outline-none transition-colors focus-visible:ring-2 focus-visible:ring-nimoura-primary/40 xs:gap-2 sm:flex-row sm:gap-3 sm:text-right"
          :aria-current="stepState(index) === 'active' ? 'step' : undefined"
          :aria-label="`${step.label} — ${stateLabel(index)}`"
          :disabled="stepState(index) !== 'done'"
          @click="stepState(index) === 'done' && emit('navigate', step.key)"
        >
          <span
            class="flex size-9 shrink-0 items-center justify-center rounded-full font-vazir text-xs font-bold transition-all xs:size-10 sm:size-10 sm:text-sm"
            :class="{
              'bg-nimoura-primary text-white shadow-[0_4px_12px_rgba(183,110,121,0.25)]':
                stepState(index) === 'active',
              'bg-nimoura-primary/15 text-nimoura-primary ring-2 ring-nimoura-primary/15':
                stepState(index) === 'done',
              'bg-nimoura-text-100/70 text-nimoura-text-400': stepState(index) === 'upcoming',
            }"
          >
            <i v-if="stepState(index) === 'done'" class="pi pi-check text-[11px]" />
            <span v-else>{{ step.number }}</span>
          </span>

          <!-- Short label — always visible on phones -->
          <span
            class="block max-w-full truncate font-vazir text-[10px] font-semibold leading-4 xs:text-[11px] sm:hidden"
            :class="{
              'text-nimoura-primary': stepState(index) === 'active',
              'text-nimoura-text-600': stepState(index) === 'done',
              'text-nimoura-text-400': stepState(index) === 'upcoming',
            }"
          >
            {{ step.shortLabel }}
          </span>

          <!-- Full labels — desktop -->
          <span class="hidden min-w-0 sm:block">
            <span
              class="block truncate font-modam text-xs font-bold sm:text-sm"
              :class="
                stepState(index) === 'upcoming'
                  ? 'text-nimoura-text-400'
                  : 'text-nimoura-velvet'
              "
            >
              {{ step.label }}
            </span>
            <span
              class="mt-0.5 block truncate text-[10px] text-nimoura-text-400"
              :class="{ 'text-nimoura-primary': stepState(index) === 'active' }"
            >
              {{ step.hint }}
            </span>
          </span>
        </button>

        <!-- Connector: behind the circles on mobile, inline on desktop -->
        <span
          v-if="index < steps.length - 1"
          class="absolute start-[60%] top-[18px] z-0 h-0.5 w-[80%] rounded-full transition-colors xs:top-[20px] sm:static sm:start-auto sm:top-auto sm:h-0.5 sm:w-auto sm:flex-1"
          :class="index < currentIndex ? 'bg-nimoura-primary' : 'bg-nimoura-text-100'"
        />
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
type StepKey = 'cart' | 'shipping' | 'payment';

const props = withDefaults(
  defineProps<{ current?: StepKey }>(),
  { current: 'cart' },
);
const emit = defineEmits<{ navigate: [step: StepKey] }>();

const steps: {
  key: StepKey;
  number: string;
  label: string;
  shortLabel: string;
  hint: string;
}[] = [
  { key: 'cart', number: '۱', label: 'سبد خرید', shortLabel: 'سبد', hint: 'بررسی کالاها' },
  { key: 'shipping', number: '۲', label: 'اطلاعات ارسال', shortLabel: 'ارسال', hint: 'آدرس و گیرنده' },
  { key: 'payment', number: '۳', label: 'پرداخت', shortLabel: 'پرداخت', hint: 'تایید نهایی' },
];

const currentIndex = computed(() => steps.findIndex((s) => s.key === props.current));

function stepState(index: number): 'done' | 'active' | 'upcoming' {
  if (index < currentIndex.value) return 'done';
  if (index === currentIndex.value) return 'active';
  return 'upcoming';
}

function stateLabel(index: number): string {
  const state = stepState(index);
  if (state === 'done') return 'تکمیل شده — قابل بازگشت';
  if (state === 'active') return 'مرحله فعلی';
  return 'مرحله بعدی';
}
</script>
