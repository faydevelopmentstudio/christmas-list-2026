import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight, Camera, ChevronDown, CircleCheck, Clock3, Expand, Gift,
  HardDrive, Keyboard, LampDesk, Plug, X,
} from 'lucide-react'
import {
  hasVerifiedPrice, money, priceDate, priceTierFor, productName, productPurchaseLabel, productPurchaseUrl,
} from './catalog'
import type { Product } from './catalog'

const categoryIcons: Record<string, typeof Gift> = {
  'Computer accessories': Keyboard,
  'Memory cards': HardDrive,
  'Home office': LampDesk,
  'Cables & connectivity': Plug,
  'Home & living': Gift,
  'Technology & storage': HardDrive,
  'Networking & Connectivity': Plug,
}

type ProductImage = NonNullable<Product['image']>
type GiftStatus = 'selected' | 'purchased'

export function ProductCard({
  product,
  selected,
  purchased,
  toggle,
  onPreview,
}: {
  product: Product
  selected: boolean
  purchased: boolean
  toggle: (key: GiftStatus, id: string) => void
  onPreview: (product: Product) => void
}) {
  const [imageFailed, setImageFailed] = useState(false)
  const name = productName(product)
  const priced = hasVerifiedPrice(product)
  const verifiedDate = priced ? priceDate.format(new Date(product.priceVerifiedOn)) : null
  const tier = priced ? priceTierFor(product.priceUsd) : null
  const Placeholder = categoryIcons[product.category ?? ''] ?? Gift

  return (
    <article
      className={`gift-card glass ${purchased ? 'is-purchased' : ''}`}
      aria-labelledby={`gift-${product.id}`}
      data-product={product.id}
    >
      <div className={`product-media ${product.image && !imageFailed ? 'has-photo' : ''}`}>
        {product.image && !imageFailed ? (
          <button className="product-preview" type="button" aria-label={`Preview image of ${name}`} onClick={() => onPreview(product)}>
            <img
              src={product.image.src}
              alt={product.image.alt}
              width={720}
              height={520}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
            />
            <span className="media-expand" aria-hidden="true"><Expand size={17} /></span>
          </button>
        ) : (
          <div className="photo-placeholder">
            <Placeholder size={44} strokeWidth={1.15} aria-hidden="true" />
            <span><Camera size={13} /> Product photo unavailable</span>
          </div>
        )}
        {tier && <span className="price-tier" data-tone={tier.tone}>{tier.name}</span>}
      </div>

      <div className="gift-body">
        <p className="product-category">{product.category ?? 'Category pending'}</p>
        <h4 id={`gift-${product.id}`}>{product.name ?? `Gift item · ${product.id}`}</h4>
        <p className="product-configuration">
          {[product.brand, product.configuration].filter(Boolean).join(' · ') || 'Brand and configuration pending'}
        </p>
        <p className="product-description">{product.description ?? 'Product details need manual verification.'}</p>
        <div className="product-price">
          {priced ? (
            <>
              <strong>{money.format(product.priceUsd)}</strong>
              <span><CircleCheck size={14} /> Verified <time dateTime={product.priceVerifiedOn}>{verifiedDate}</time></span>
            </>
          ) : (
            <span className="unverified-price"><Clock3 size={15} /> Price unverified</span>
          )}
        </div>
        <details className="product-details">
          <summary>Specifications <ChevronDown size={17} /></summary>
          <dl>
            <div><dt>{product.amazonUrl ? 'Amazon ID' : 'Product ID'}</dt><dd>{product.id}</dd></div>
            {product.specs.map(({ label, value }) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          {!product.configuration && <p>Selected configuration needs manual confirmation.</p>}
          {product.specs.length === 0 && <p>Specifications need manual entry.</p>}
          {!priced && <p>Price and verification date need manual entry.</p>}
          <div className="product-sources">
            {product.detailsSource && product.detailsSource.url !== productPurchaseUrl(product) && (
              <a href={product.detailsSource.url} target="_blank" rel="noreferrer">{product.detailsSource.label} <ArrowUpRight size={13} /></a>
            )}
            {priced && <a href={product.priceSource.url} target="_blank" rel="noreferrer">{product.priceSource.label} <ArrowUpRight size={13} /></a>}
          </div>
        </details>
        <div className="gift-checks">
          <label>
            <input type="checkbox" checked={selected} onChange={() => toggle('selected', product.id)} />
            Select <span className="sr-only">{name}</span>
          </label>
          <label>
            <input type="checkbox" checked={purchased} onChange={() => toggle('purchased', product.id)} />
            Bought <span className="sr-only">{name}</span>
          </label>
        </div>
        <a className="button amazon-button" href={productPurchaseUrl(product)} target="_blank" rel="noopener noreferrer">
          {productPurchaseLabel(product)} <span className="sr-only">for {name}</span><ArrowUpRight size={16} />
        </a>
      </div>
    </article>
  )
}

export function ImagePreview({ image, onClose }: { image: ProductImage; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="image-dialog"
      aria-labelledby="preview-heading"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
    >
      <div className="image-dialog-panel">
        <div className="image-dialog-heading">
          <h2 id="preview-heading">Product image</h2>
          <button className="button icon-button" type="button" aria-label="Close image preview" autoFocus onClick={() => dialog.current?.close()}>
            <X size={19} />
          </button>
        </div>
        <img src={image.src} alt={image.alt} referrerPolicy="no-referrer" />
        <a href={image.source.url} target="_blank" rel="noreferrer">{image.source.label} <ArrowUpRight size={13} /></a>
      </div>
    </dialog>
  )
}
