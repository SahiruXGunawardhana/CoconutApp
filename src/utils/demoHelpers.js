export const getGreeting = (date = new Date()) => {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const statusPalette = {
  attention: { fg: '#9A6A1B', bg: '#FCF1DE', dot: '#E8AB52' },
  inspect: { fg: '#A5392C', bg: '#F9E4E0', dot: '#D9574A' },
  healthy: { fg: '#246B50', bg: '#EAF3EC', dot: '#3A8A68' },
};
