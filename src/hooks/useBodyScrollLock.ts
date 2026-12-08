import { useEffect, useRef } from 'react';

let activeLockCount = 0;
let savedScrollX = 0;
let savedScrollY = 0;
let prevBodyOverflow = '';
let prevHtmlOverflow = '';
let prevBodyPaddingRight = '';
let prevBodyOverscroll = '';
let prevHtmlOverscroll = '';
let listenersAttached = false;

const findScrollableContainer = (target: EventTarget | null): HTMLElement | null => {
  if (!(target instanceof Node)) return null;
  const element = target instanceof HTMLElement ? target : target.parentElement;
  if (!element) return null;
  return element.closest<HTMLElement>('[data-lightbox-scroll="true"]');
};

const handleWheelLock = (e: WheelEvent) => {
  // Chặn zoom trình duyệt bằng Ctrl + Wheel hoặc trackpad pinch trên toàn overlay
  if (e.ctrlKey) {
    e.preventDefault();
    return;
  }

  const scrollContainer = findScrollableContainer(e.target);
  if (!scrollContainer) {
    e.preventDefault();
    return;
  }

  const canScrollY = scrollContainer.scrollHeight > scrollContainer.clientHeight + 1;
  const canScrollX = scrollContainer.scrollWidth > scrollContainer.clientWidth + 1;

  if (!canScrollY && !canScrollX) {
    e.preventDefault();
    return;
  }

  // Ngăn scroll chaining ra trang nền khi cuộn chạm biên trong modal/lightbox
  const atTop = scrollContainer.scrollTop <= 0;
  const atBottom =
    scrollContainer.scrollTop + scrollContainer.clientHeight >= scrollContainer.scrollHeight - 1;
  const atLeft = scrollContainer.scrollLeft <= 0;
  const atRight =
    scrollContainer.scrollLeft + scrollContainer.clientWidth >= scrollContainer.scrollWidth - 1;

  const scrollingVerticallyOnly = Math.abs(e.deltaY) >= Math.abs(e.deltaX);
  if (scrollingVerticallyOnly) {
    if (!canScrollY || (atTop && e.deltaY < 0) || (atBottom && e.deltaY > 0)) {
      e.preventDefault();
    }
  } else if (!canScrollX || (atLeft && e.deltaX < 0) || (atRight && e.deltaX > 0)) {
    e.preventDefault();
  }
};

const handleTouchMoveLock = (e: TouchEvent) => {
  const target = e.target;
  if (
    target instanceof HTMLElement &&
    (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
  ) {
    return;
  }

  // Chặn pinch-zoom ngoài ý muốn khi đang mở Lightbox
  if (e.touches.length > 1) {
    e.preventDefault();
    return;
  }

  const scrollContainer = findScrollableContainer(target);
  if (!scrollContainer) {
    e.preventDefault();
    return;
  }

  const canScrollY = scrollContainer.scrollHeight > scrollContainer.clientHeight + 1;
  const canScrollX = scrollContainer.scrollWidth > scrollContainer.clientWidth + 1;

  if (!canScrollY && !canScrollX) {
    e.preventDefault();
  }
};

const acquireScrollLock = () => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  activeLockCount += 1;
  if (activeLockCount > 1) return;

  const docEl = document.documentElement;
  const body = document.body;

  savedScrollX = window.scrollX || window.pageXOffset || 0;
  savedScrollY = window.scrollY || window.pageYOffset || 0;

  prevHtmlOverflow = docEl.style.overflow;
  prevBodyOverflow = body.style.overflow;
  prevBodyPaddingRight = body.style.paddingRight;
  prevBodyOverscroll = body.style.overscrollBehavior;
  prevHtmlOverscroll = docEl.style.overscrollBehavior;

  const scrollbarWidth = window.innerWidth - docEl.clientWidth;
  if (scrollbarWidth > 0) {
    const computedPaddingRight = parseFloat(window.getComputedStyle(body).paddingRight || '0') || 0;
    body.style.paddingRight = `${computedPaddingRight + scrollbarWidth}px`;
  }

  docEl.style.overflow = 'hidden';
  body.style.overflow = 'hidden';
  docEl.style.overscrollBehavior = 'none';
  body.style.overscrollBehavior = 'none';

  if (!listenersAttached) {
    window.addEventListener('wheel', handleWheelLock, { passive: false });
    window.addEventListener('touchmove', handleTouchMoveLock, { passive: false });
    listenersAttached = true;
  }
};

const releaseScrollLock = () => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  activeLockCount = Math.max(0, activeLockCount - 1);
  if (activeLockCount > 0) return;

  const docEl = document.documentElement;
  const body = document.body;

  if (listenersAttached) {
    window.removeEventListener('wheel', handleWheelLock);
    window.removeEventListener('touchmove', handleTouchMoveLock);
    listenersAttached = false;
  }

  docEl.style.overflow = prevHtmlOverflow;
  body.style.overflow = prevBodyOverflow;
  body.style.paddingRight = prevBodyPaddingRight;
  body.style.overscrollBehavior = prevBodyOverscroll;
  docEl.style.overscrollBehavior = prevHtmlOverscroll;

  try {
    window.scrollTo({ top: savedScrollY, left: savedScrollX, behavior: 'instant' as ScrollBehavior });
  } catch {
    window.scrollTo(savedScrollX, savedScrollY);
  }
};

/**
 * Khóa cuộn trang nền khi Lightbox / Modal đang mở (hỗ trợ cả desktop & mobile,
 * an toàn khi mở lồng nhiều modal và tự động cleanup khi unmount).
 */
export const useBodyScrollLock = (isLocked: boolean) => {
  const isHoldingLockRef = useRef(false);

  useEffect(() => {
    if (isLocked && !isHoldingLockRef.current) {
      acquireScrollLock();
      isHoldingLockRef.current = true;
    } else if (!isLocked && isHoldingLockRef.current) {
      releaseScrollLock();
      isHoldingLockRef.current = false;
    }

    return () => {
      if (isHoldingLockRef.current) {
        releaseScrollLock();
        isHoldingLockRef.current = false;
      }
    };
  }, [isLocked]);
};
