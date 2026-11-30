import type { Swiper } from 'swiper'

export function observeSlideSizes(swiper: Swiper): () => void {
  let frame: number | undefined
  const observer = new ResizeObserver(() => {
    if (frame !== undefined) cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      frame = undefined
      if (!swiper.destroyed) swiper.update()
    })
  })

  swiper.slides.forEach((slide) => observer.observe(slide))

  return () => {
    observer.disconnect()
    if (frame !== undefined) cancelAnimationFrame(frame)
  }
}
