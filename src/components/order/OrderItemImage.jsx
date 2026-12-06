import { getImageUrlByKey } from '@/api/images'

export default function OrderItemImage({ image, width, height, className }) {
  return (
    <img
      className={className}
      src={getImageUrlByKey(image, { width: width * 2, height: height * 2, quality: 80 })}
      alt=""
      width={width}
      height={height}
      loading="lazy"
    />
  )
}
