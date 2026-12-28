<template>
  <div
    class="choice-option option-row"
    :class="{
      'choice-option--selected': selected,
      'option-selected': selected,
      'choice-option--explained': popoverOpen,
    }"
  >
    <button
      :ref="(el) => emit('optionRef', option.id, el)"
      class="choice-option__button option-item"
      :class="{ 'choice-option__button--selected': selected }"
      type="button"
      :role="multiSelect ? 'checkbox' : 'radio'"
      :aria-checked="selected"
      :tabindex="tabIndex"
      :aria-describedby="popoverOpen ? popoverId : undefined"
      @click="emit('choose', option)"
      @keydown.enter.prevent="emit('choose', option)"
      @keydown.space.prevent="emit('choose', option)"
      @keydown.up.prevent="!multiSelect && emit('focusSibling', index, -1)"
      @keydown.down.prevent="!multiSelect && emit('focusSibling', index, 1)"
      @keydown.left.prevent="!multiSelect && emit('focusSibling', index, -1)"
      @keydown.right.prevent="!multiSelect && emit('focusSibling', index, 1)"
    >
      <span class="choice-option__content option-content">
        <span v-if="multiSelect" class="choice-box" aria-hidden="true">
          <Icon v-if="selected" name="check-circle" :size="16" />
        </span>
        <span v-if="nonTouch" class="choice-option__prefix option-prefix" aria-hidden="true">
          {{ String.fromCharCode(65 + index) }}.
        </span>
        <span class="choice-option__text option-text">{{ option.text }}</span>
        <Icon
          v-if="!multiSelect && !option.description"
          class="choice-arrow"
          name="arrow-right"
          :size="17"
        />
      </span>
    </button>
    <div v-if="option.description" class="choice-option__info option-info-wrapper">
      <IconButton
        class="choice-option__info-action info-icon"
        data-testid="choice-option-info"
        icon="info-circle"
        size="sm"
        :aria-expanded="popoverOpen"
        :aria-controls="popoverId"
        :aria-describedby="popoverOpen ? popoverId : undefined"
        aria-label="Meer informatie"
        @click.stop="emit('showPopover', option, $event)"
        @keydown.escape.stop="emit('closePopover')"
        @mouseenter.stop="emit('showPopover', option, $event)"
        @mouseleave.stop="emit('schedulePopoverClose')"
        @focus.stop="emit('showPopover', option, $event)"
        @blur.stop="emit('schedulePopoverClose')"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import Icon from "../primitives/Icon.vue";
import IconButton from "../primitives/IconButton.vue";
import type { QuestionOption } from "../../types";

const props = defineProps<{
  option: QuestionOption;
  index: number;
  selected: boolean;
  multiSelect: boolean;
  nonTouch: boolean;
  tabIndex: number;
  popoverOpen: boolean;
}>();

const popoverId = computed(() => `option-info-${props.option.id}`);

const emit = defineEmits<{
  choose: [option: QuestionOption];
  optionRef: [optionId: string, el: Element | unknown];
  focusSibling: [index: number, delta: number];
  showPopover: [option: QuestionOption, event: MouseEvent | FocusEvent];
  togglePopover: [option: QuestionOption, event: MouseEvent | FocusEvent];
  schedulePopoverClose: [];
  closePopover: [];
}>();
</script>

<style scoped>
.choice-option {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: stretch;
  width: 100%;
  overflow: hidden;
  border: 0;
  border-radius: var(--md-sys-shape-corner-medium);
  background-color: var(--panel-surface);
  box-shadow: inset 0 0 0 1px var(--panel-line);
  color: var(--md-sys-color-on-surface);
  transition:
    background-color var(--motion-duration-medium) var(--motion-easing-standard),
    box-shadow var(--motion-duration-medium) var(--motion-easing-standard),
    transform var(--motion-duration-short) var(--motion-easing-standard);
}

.choice-option:hover {
  background-color: color-mix(
    in srgb,
    var(--md-sys-color-primary) 4%,
    var(--md-sys-color-surface-container-lowest)
  );
}

.choice-option:focus-within {
  outline: none;
  box-shadow: inset 4px 0 0 var(--md-sys-color-primary);
  background-color: color-mix(
    in srgb,
    var(--md-sys-color-primary) 6%,
    var(--md-sys-color-surface-container-lowest)
  );
}

.choice-option--selected {
  box-shadow: inset 3px 0 0 var(--md-sys-color-primary);
  background-color: color-mix(
    in srgb,
    var(--md-sys-color-primary) 8%,
    var(--md-sys-color-surface-container-lowest)
  );
  color: var(--md-sys-color-primary);
}

.choice-option__button {
  display: flex;
  align-items: center;
  width: 100%;
  box-sizing: border-box;
  min-height: 56px;
  padding: var(--spacing-md);
  border: none;
  border-radius: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
  overflow: hidden;
  position: relative;
  text-align: left;
  touch-action: manipulation;
}

.choice-option__button:focus-visible .choice-option__text {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: var(--spacing-xs);
}

.choice-option__button:focus-visible {
  outline: none;
}

.choice-option__button::before {
  content: "";
  position: absolute;
  inset: 0;
  background-color: var(--md-sys-color-primary);
  opacity: 0;
  transition: opacity var(--motion-duration-medium) var(--motion-easing-standard);
  pointer-events: none;
}

.choice-option__button:active::before {
  opacity: var(--md-sys-state-pressed-state-layer-opacity);
  transition-duration: var(--motion-duration-press);
}

.choice-option--selected .choice-option__prefix {
  color: var(--md-sys-color-on-primary);
  background-color: var(--md-sys-color-primary);
}

.choice-option__content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
}

.choice-option__prefix {
  min-width: 1.75em;
  height: 1.75em;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--md-sys-shape-corner-small);
  background-color: color-mix(in srgb, var(--md-sys-color-primary) 10%, transparent);
  color: var(--md-sys-color-primary);
  font-size: 0.9em;
  font-weight: 620;
  line-height: 1;
}

.choice-option__text {
  flex-grow: 1;
  font: var(--md-sys-typescale-body-large);
  line-height: 1.4;
}

.choice-option__info {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding-inline: var(--spacing-sm);
}

@media (max-width: 599.98px) {
  .choice-option__button {
    min-height: 56px;
    padding: var(--spacing-sm) var(--spacing-md);
  }

  .choice-option__prefix {
    min-width: 1.6em;
    height: 1.6em;
    font-size: 0.85em;
  }
}

.choice-option__text {
  font-weight: 510;
  letter-spacing: -0.01em;
}
.choice-option__prefix {
  flex: none;
}
.choice-arrow {
  flex: none;
  color: var(--md-sys-color-on-surface-variant);
  transition: transform 0.28s var(--motion-easing-out);
}
.choice-option__button:is(:hover, :focus-visible) .choice-arrow {
  transform: translateX(3px);
  color: var(--md-sys-color-primary);
}
.choice-option:has(.choice-option__button:active) {
  transform: scale(0.991);
}
.choice-box {
  display: grid;
  place-items: center;
  flex: none;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 0.375rem;
  box-shadow: inset 0 0 0 1.5px var(--md-sys-color-outline);
}
.choice-option--selected .choice-box {
  background: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary);
  box-shadow: none;
}
.choice-option--selected .choice-box :deep(svg) {
  animation: check-in 0.23s var(--motion-easing-out);
}
.choice-box + .choice-option__prefix {
  order: 1;
}
@keyframes check-in {
  from {
    transform: scale(0.6);
    opacity: 0.2;
  }
}
@media (max-width: 599.98px), (pointer: coarse) {
  .choice-option__prefix {
    display: none;
  }
  .choice-option__button {
    padding-block: 0.8rem;
  }
  .choice-option__info {
    padding-inline: 0 var(--spacing-xs);
  }
}
.choice-option--explained .choice-option__info-action {
  color: var(--md-sys-color-primary);
  background: var(--md-sys-color-primary-container);
}
.choice-option__prefix,
.choice-box {
  transition:
    background-color var(--motion-duration-medium) var(--motion-easing-standard),
    color var(--motion-duration-short) var(--motion-easing-standard);
}
@media (prefers-reduced-motion: reduce) {
  .choice-option:has(.choice-option__button:active),
  .choice-option__button:is(:hover, :focus-visible) .choice-arrow {
    transform: none;
  }
}
</style>
