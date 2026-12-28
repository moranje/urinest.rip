import { getCurrentScope, onScopeDispose, ref } from "vue";
import type { PopoverStyle, QuestionOption } from "../types";

export function usePopover() {
  const activePopoverOptionId = ref<string | null>(null);
  const popoverShouldFocus = ref(false);
  const popoverDescription = ref("");
  const popoverStyle = ref<PopoverStyle>({ top: "0px", left: "0px", visibility: "hidden" });
  let hidePopoverTimeout: ReturnType<typeof setTimeout> | null = null;
  let focusRestoreTarget: HTMLElement | null = null;
  let ignoredFocusTarget: HTMLElement | null = null;

  let anchor: HTMLElement | null = null;
  const showPopover = (option: QuestionOption, event: MouseEvent | FocusEvent): void => {
    if (event.type === "mouseenter" && popoverShouldFocus.value) return;
    if (hidePopoverTimeout) clearTimeout(hidePopoverTimeout);
    const target = event.currentTarget as HTMLElement;
    if (event.type === "focus" && target === ignoredFocusTarget) {
      ignoredFocusTarget = null;
      return;
    }
    const shouldManageFocus = event.type === "click";
    popoverShouldFocus.value = shouldManageFocus;
    if (shouldManageFocus) focusRestoreTarget = target;
    anchor = target;
    activePopoverOptionId.value = option.id;
    popoverDescription.value = option.description || "";

    positionPopover();
  };

  function positionPopover(): void {
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const margin = 16;
    const availableWidth = windowWidth - margin * 2;
    const popoverWidth = Math.min(300, availableWidth);
    const gap = 5;
    const viewportMaxHeight = Math.max(48, windowHeight - margin * 2);
    const preferredMaxHeight = Math.min(300, viewportMaxHeight);

    const spaceBelow = Math.max(0, windowHeight - margin - rect.bottom - gap);
    const spaceAbove = Math.max(0, rect.top - gap - margin);
    const opensBelow = spaceBelow >= Math.min(200, preferredMaxHeight) || spaceBelow >= spaceAbove;
    const placementSpace = opensBelow ? spaceBelow : spaceAbove;
    const popoverMaxHeight = Math.max(48, Math.min(preferredMaxHeight, placementSpace));

    const style: PopoverStyle = {
      position: "fixed",
      visibility: "visible",
      opacity: 1,
      maxWidth: `${popoverWidth}px`,
      maxHeight: `${popoverMaxHeight}px`,
    };

    if (placementSpace < 80) {
      style.maxHeight = `${preferredMaxHeight}px`;
      style.top = `${margin}px`;
    } else if (opensBelow) {
      style.top = `${Math.max(
        margin,
        Math.min(rect.bottom + gap, windowHeight - margin - popoverMaxHeight),
      )}px`;
    } else {
      // Anchor by the actual bottom edge so short notes sit next to the button.
      style.bottom = `${Math.max(margin, Math.min(windowHeight - rect.top + gap, windowHeight - margin - popoverMaxHeight))}px`;
    }

    // Use the outer margin on wide desktops so every answer remains readable.
    const card = anchor.closest?.(".question-panel")?.getBoundingClientRect();
    if (card && card.right + margin * 2 + popoverWidth <= windowWidth) {
      style.left = `${card.right + margin}px`;
      style.top = `${Math.max(margin, Math.min(rect.top, windowHeight - margin - preferredMaxHeight))}px`;
      delete style.bottom;
      style.maxHeight = `${preferredMaxHeight}px`;
      popoverStyle.value = style;
      return;
    }
    const iconCenter = rect.left + rect.width / 2;
    let left = iconCenter - popoverWidth / 2;
    if (left + popoverWidth > windowWidth - margin) {
      left = windowWidth - margin - popoverWidth;
    }
    if (left < margin) {
      left = margin;
    }
    style.left = `${left}px`;

    popoverStyle.value = style;
  }

  const closePopover = (): void => {
    if (hidePopoverTimeout) {
      clearTimeout(hidePopoverTimeout);
      hidePopoverTimeout = null;
    }
    const target = popoverShouldFocus.value ? focusRestoreTarget : null;
    anchor = null;
    activePopoverOptionId.value = null;
    popoverShouldFocus.value = false;
    popoverStyle.value.visibility = "hidden";
    popoverStyle.value.opacity = 0;
    ignoredFocusTarget = target;
    queueMicrotask(() => {
      if (target && document.contains(target)) target.focus({ preventScroll: true });
      else if (ignoredFocusTarget === target) ignoredFocusTarget = null;
    });
  };

  const cancelPopoverClose = (): void => {
    if (hidePopoverTimeout) {
      clearTimeout(hidePopoverTimeout);
      hidePopoverTimeout = null;
    }
  };

  const schedulePopoverClose = (): void => {
    if (hidePopoverTimeout) clearTimeout(hidePopoverTimeout);
    hidePopoverTimeout = setTimeout(() => {
      if (popoverShouldFocus.value && document.activeElement?.closest(".info-popover")) return;
      closePopover();
    }, 300);
  };

  const togglePopover = (option: QuestionOption, event: MouseEvent | FocusEvent): void => {
    if (activePopoverOptionId.value === option.id) {
      closePopover();
    } else {
      showPopover(option, event);
    }
  };

  if (getCurrentScope() && typeof window !== "undefined") {
    const followAnchor = (event: Event) => {
      if (!anchor || (event.target instanceof Element && event.target.closest(".info-popover")))
        return;
      if (!anchor.isConnected) {
        closePopover();
        return;
      }
      positionPopover();
    };
    window.addEventListener("resize", followAnchor);
    window.addEventListener("scroll", followAnchor, true);
    onScopeDispose(() => {
      cancelPopoverClose();
      window.removeEventListener("resize", followAnchor);
      window.removeEventListener("scroll", followAnchor, true);
    });
  }

  return {
    activePopoverOptionId,
    popoverShouldFocus,
    popoverDescription,
    popoverStyle,
    showPopover,
    closePopover,
    cancelPopoverClose,
    schedulePopoverClose,
    togglePopover,
  };
}
