import PhotoSwipeLightbox from 'photoswipe/lightbox';

let lightboxes: PhotoSwipeLightbox[] = [];

export function initPhotoSwipeGalleries(): void {
  if (typeof window === 'undefined') return;

  lightboxes.forEach((lb) => lb.destroy());
  lightboxes = [];

  const galleries = document.querySelectorAll<HTMLElement>('[data-pswp-gallery]');
  galleries.forEach((galleryEl) => {
    const lightbox = new PhotoSwipeLightbox({
      gallery: galleryEl,
      children: 'a[data-pswp-width][data-pswp-height]',
      pswpModule: () => import('photoswipe'),
      bgOpacity: 0.94,
      padding: { top: 28, bottom: 28, left: 24, right: 24 },
      initialZoomLevel: 'fit',
      secondaryZoomLevel: 1.5,
      maxZoomLevel: 3,
      wheelToZoom: true,
    });

    lightbox.init();
    lightboxes.push(lightbox);
  });
}
