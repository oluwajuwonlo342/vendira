const activeLocks = new Set();

const syncScrollState = () => {
  if (typeof document === 'undefined') return;
  if (activeLocks.size > 0) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }
};

export const lockScroll = (key) => {
  activeLocks.add(key);
  syncScrollState();
};

export const unlockScroll = (key) => {
  activeLocks.delete(key);
  syncScrollState();
};
