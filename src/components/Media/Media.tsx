'use client'
import styles from './Media.module.scss'
import classnames from 'classnames'
import { useInView } from 'react-intersection-observer'
import { useState, type CSSProperties } from 'react'
import Image from 'next/image'

type MediaProps = {
  url: string
  alt: string
  className?: string
  type: 'image' | 'video'
  width: number
  height: number
  preserveVideoAspectRatioOnDesktop?: boolean
}

export default function Media({
  url,
  alt,
  className,
  type,
  width,
  height,
  preserveVideoAspectRatioOnDesktop = false,
}: MediaProps) {
  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: true,
  })
  const [isLoaded, setIsLoaded] = useState(false)
  const [videoAspectRatio, setVideoAspectRatio] = useState<string>()

  if (type === 'video') {
    const srcProperties = {
      [inView ? 'src' : 'data-src']: url,
    }

    const handleVideoLoad = (e: React.SyntheticEvent<HTMLVideoElement>) => {
      setIsLoaded(true)
      // Forza il play su iOS
      if (inView) {
        e.currentTarget.play().catch(() => {
          // Ignora errori se il play fallisce
        })
      }
    }

    return (
      <span
        className={classnames(
          styles.media,
          styles.video,
          {
            [styles.view]: isLoaded && inView,
            [styles.preserveVideoAspectRatioOnDesktop]: preserveVideoAspectRatioOnDesktop,
          },
          className,
        )}
        style={{ '--media-aspect-ratio': videoAspectRatio ?? `${width}/${height}` } as CSSProperties}
        ref={ref}
      >
        <video
          {...srcProperties}
          title={alt}
          autoPlay
          muted
          playsInline
          webkit-playsinline="true"
          loop
          preload="auto"
          onLoadedMetadata={({ currentTarget }) => {
            if (currentTarget.videoWidth > 0 && currentTarget.videoHeight > 0) {
              setVideoAspectRatio(`${currentTarget.videoWidth}/${currentTarget.videoHeight}`)
            }
          }}
          onLoadedData={handleVideoLoad}
          onCanPlay={(e) => {
            // Forza il play anche su canPlay per iOS
            if (inView) {
              e.currentTarget.play().catch(() => {})
            }
          }}
        />
      </span>
    )
  }

  return (
    <span
      className={classnames(styles.media, { [styles.view]: isLoaded && inView }, className)}
      style={{ aspectRatio: `${width}/${height}` }}
      ref={ref}
    >
      {inView && (
        <Image src={url} alt={alt} width={width} height={height} onLoad={() => setIsLoaded(true)} />
      )}
    </span>
  )
}
