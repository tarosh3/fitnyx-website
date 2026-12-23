const assetRoot = `${import.meta.env.BASE_URL}assets/landing/`

export default function PhonePreview({ screen, alt, priority = false }) {
  return (
    <div className="fit-phone">
      <img
        src={`${assetRoot}screen-${screen}.webp`}
        alt={alt}
        width="660"
        height="1435"
        fetchPriority={priority ? 'high' : 'auto'}
        loading={priority ? 'eager' : 'lazy'}
      />
    </div>
  )
}
