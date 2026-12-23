import { useEffect } from 'react'
import { Access } from './ui'
import FAQ from './FAQ'
import Membership from './Membership'

export default function End({ open }) {
  useEffect(() => {
    const enter = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('inView')
          enter.unobserve(entry.target)
        }
      },
      { threshold: 0.08 },
    )
    // On phones, the controls and copy can be a full screen below the art.
    document
      .querySelectorAll(
        '.membership, .memberDetails, .memberActions, #faq, .faqRow, .faqSupport, .closeup, .closeupCopy, .closeupCopy .access',
      )
      .forEach((section) => enter.observe(section))
    return () => enter.disconnect()
  }, [])
  return (
    <>
      <Membership open={open} />
      <FAQ open={open} />
      <div className="closeup" id="show-up">
        <picture>
          <source
            media="(max-aspect-ratio: 2/3)"
            srcSet="/home/chalk-portrait.webp"
          />
          <img loading="lazy" src="/home/chalk.webp" alt="" />
        </picture>
        <div className="closeupCopy">
          <h2>
            <span>Show up.</span>{' '}
            <span>
              <em>Get stronger.</em>
            </span>
          </h2>
          <Access open={open} />
        </div>
      </div>
    </>
  )
}
