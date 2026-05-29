const hero = new URL('../../../assets/hero.jpeg', import.meta.url).href;
const final = new URL('../../../assets/final.jpeg', import.meta.url).href;

const gallery = [
  new URL('../../../assets/gallery-1.jpeg', import.meta.url).href,
  new URL('../../../assets/gallery-2.jpeg', import.meta.url).href,
  new URL('../../../assets/gallery-3.jpeg', import.meta.url).href,
  new URL('../../../assets/gallery-4.jpeg', import.meta.url).href,
  new URL('../../../assets/gallery-5.jpeg', import.meta.url).href,
  new URL('../../../assets/gallery-6.jpeg', import.meta.url).href,
];

const timeline = [
  new URL('../../../assets/timeline-1.jpeg', import.meta.url).href,
  new URL('../../../assets/timeline-2.jpeg', import.meta.url).href,
  new URL('../../../assets/timeline-3.jpeg', import.meta.url).href,
  new URL('../../../assets/timeline-4.jpeg', import.meta.url).href,
  new URL('../../../assets/timeline-5.jpeg', import.meta.url).href,
  new URL('../../../assets/timeline-6.jpeg', import.meta.url).href,
];

const album = [
  new URL('../../../assets/album-1.jpeg', import.meta.url).href,
  new URL('../../../assets/album-2.jpeg', import.meta.url).href,
  new URL('../../../assets/album-3.jpeg', import.meta.url).href,
  new URL('../../../assets/album-4.jpeg', import.meta.url).href,
  new URL('../../../assets/album-5.jpeg', import.meta.url).href,
  new URL('../../../assets/album-6.jpeg', import.meta.url).href,
  new URL('../../../assets/album-7.jpeg', import.meta.url).href,
  new URL('../../../assets/album-8.jpeg', import.meta.url).href,
  new URL('../../../assets/album-10.jpeg', import.meta.url).href,
  new URL('../../../assets/album-11.jpeg', import.meta.url).href,
  new URL('../../../assets/album-13.jpeg', import.meta.url).href,
  new URL('../../../assets/album-14.jpeg', import.meta.url).href,
  new URL('../../../assets/album-15.jpeg', import.meta.url).href,
  new URL('../../../assets/album-16.jpeg', import.meta.url).href,
  new URL('../../../assets/album-17.jpeg', import.meta.url).href,
];

export const photos = {
  hero,
  quote: hero,
  original: hero,
  gallery,
  timeline,
  album,
  final,
};
