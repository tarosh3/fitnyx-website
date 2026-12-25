import { useEffect, useRef } from 'react'
import useReducedMotion from '../home/useReducedMotion'
import './character.css'

// Articulated vector trace of the app's illustrations/filo.png. Origins and
// pivots use the original 658 x 720 artwork's coordinate system.
function Seed() {
  return (
    <svg className="filo-seed" viewBox="0 0 658 720" aria-hidden="true">
      <g
        className="seed-body"
        fill="#e2f9e6"
        stroke="#46b481"
        strokeWidth="10"
        strokeLinejoin="round"
      >
        <g className="seed-wave">
          <path d="M428 440 Q509 414 529 365 C539 335 565 355 560 380 C584 362 620 387 591 424 Q540 500 449 495Z" />
          <path
            fill="#bdeecb"
            stroke="none"
            d="M447 454 Q500 500 589 422 Q540 499 449 490Z"
          />
        </g>
        <g className="seed-knot" fill="#144d33" strokeWidth="8">
          <path d="M229 445 Q158 399 104 427 Q133 495 218 476Z" />
          <path d="M225 462 Q161 448 133 512 Q195 521 225 462Z" />
          <path d="M173 427 Q196 442 201 462" strokeWidth="4" />
        </g>
        <path d="M245 428 C224 481 203 535 242 611 C264 651 222 661 239 687 C250 703 302 703 312 677 C320 647 328 634 367 635 C355 677 362 693 410 692 C452 693 463 666 430 649 C438 628 493 602 484 518 Q479 461 434 423Z" />
        <path
          fill="#bceccb"
          stroke="none"
          d="M236 557 Q235 587 249 612 C266 656 229 664 244 684 Q253 693 270 692 C246 689 271 640 296 642 Q316 642 306 678 C319 649 318 637 344 633 Q382 629 415 615 C368 668 401 682 432 683 Q394 693 377 679 Q365 672 374 631 L404 618 Q264 630 269 504 L241 478Z"
        />
        <path d="M236 458 C204 491 137 547 163 582 C190 614 230 580 254 527" />
        <path
          stroke="none"
          fill="#bceccb"
          d="M191 516 Q146 568 177 587 Q213 600 248 529 Q241 537 234 546 Q211 585 180 573 Q160 562 191 516Z"
        />
        <path
          fill="#154d34"
          stroke="none"
          d="M229 445 Q358 477 457 409 Q479 463 377 531 Q305 525 223 471Z"
        />
        <path
          fill="#46b481"
          stroke="none"
          d="M252 468Q283 489 343 496Q293 487 252 468M450 451Q443 465 419 473Q431 471 450 451"
        />
        <g className="seed-head">
          <path d="M287 135 C261 203 149 231 144 332 C137 441 232 477 344 465 C467 454 532 405 482 283 C438 175 341 192 323 131Z" />
          <path
            fill="#bfedcd"
            stroke="none"
            d="M282 155 C255 212 139 246 149 356 Q158 458 298 461 C160 444 146 312 252 231 Q307 191 313 164Z"
          />
          <g className="seed-leaf">
            <path d="M333 160 C306 15 186 94 148 18 C105 198 253 126 309 166" />
            <path
              fill="#bdeecd"
              stroke="none"
              d="M150 35C190 102 311 57 312 166C268 126 126 176 150 35Z"
            />
            <path
              fill="#216b48"
              stroke="none"
              d="M148 54 C163 127 277 96 312 166 C256 112 148 191 148 54Z"
            />
          </g>
          <g className="seed-face" stroke="none" fill="#114b30">
            <path d="M221 299C224 274 255 266 261 276Q262 279 256 280Q238 284 225 302Q219 306 221 299M390 248C396 236 423 238 430 255Q432 262 425 258Q411 249 395 251Q388 253 390 248" />
            <ellipse
              cx="241"
              cy="408"
              rx="24"
              ry="19"
              transform="rotate(12 241 408)"
              fill="#bfecca"
            />
            <ellipse
              cx="452"
              cy="371"
              rx="23"
              ry="18"
              transform="rotate(-32 452 371)"
              fill="#bfecca"
            />
            <g className="seed-look">
              {[
                [258, 353, 25],
                [419, 323, 23],
              ].map(([x, y, r]) => (
                <g
                  key={x}
                  transform={'translate(' + x + ' ' + y + ') rotate(-10)'}
                >
                  <g className="seed-eye">
                    <ellipse rx={r} ry="34" />
                    <ellipse cx="-6" cy="-17" rx="6.5" ry="8.5" fill="#fff" />
                  </g>
                </g>
              ))}
            </g>
            <g className="seed-mouth">
              <path d="M308 364 Q307 356 315 358 Q345 369 376 348 Q384 345 384 355 C380 411 317 418 308 364Z" />
              <path
                d="M326 388Q343 368 369 383Q353 404 326 388"
                fill="#69c796"
              />
            </g>
          </g>
        </g>
      </g>
    </svg>
  )
}

export default function FiloCharacter({ thinking }) {
  const stage = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) return
    const el = stage.current
    const watch = new IntersectionObserver(([entry]) => {
      el.classList.toggle('resting', !entry.isIntersecting)
    })
    watch.observe(el)
    function look(event) {
      if (event.pointerType !== 'mouse' || el.classList.contains('resting'))
        return
      const rect = el.getBoundingClientRect()
      const x = event.clientX - rect.left - rect.width * 0.5
      const y = event.clientY - rect.top - rect.height * 0.49
      const distance = Math.max(150, Math.hypot(x, y))
      el.style.setProperty('--look-x', (x / distance) * 9 + 'px')
      el.style.setProperty('--look-y', (y / distance) * 7 + 'px')
    }
    window.addEventListener('pointermove', look)
    return () => {
      watch.disconnect()
      window.removeEventListener('pointermove', look)
    }
  }, [reduced])

  function greet() {
    if (reduced) return
    const el = stage.current
    for (const animation of el.getAnimations({ subtree: true })) {
      if (
        ['seed-wave', 'seed-hop', 'seed-spark'].includes(
          animation.animationName,
        )
      ) {
        animation.currentTime = 0
        animation.play()
      }
    }
  }

  return (
    <button
      type="button"
      disabled={reduced}
      className="filo-stage"
      ref={stage}
      onClick={greet}
      aria-label={reduced ? 'Filo, the FitNyx coach' : 'Wave to Filo'}
      data-thinking={thinking}
    >
      <svg className="seed-track" viewBox="0 0 700 640" aria-hidden="true">
        <g fill="none" stroke="currentColor" transform="rotate(-27 350 320)">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <ellipse
              key={i}
              cx="350"
              cy="320"
              rx={358 - i * 13}
              ry={217 - i * 13}
              opacity={0.14 + i * 0.037}
            />
          ))}
          <ellipse
            className="seed-lap"
            cx="350"
            cy="320"
            rx="332"
            ry="191"
            pathLength="100"
            strokeDasharray="10 44 2 44"
            strokeWidth="3"
          />
        </g>
        <g
          className="seed-spark"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="7"
        >
          <path d="m531 157 22-36m0 59 43-18m-32 47 31 5" />
        </g>
        <path
          fill="currentColor"
          d="M94 370q3 28 26 30-23 2-26 30-3-28-26-30 23-2 26-30M161 185q2 16 16 18-14 2-16 18-2-16-16-18 14-2 16-18"
        />
      </svg>
      <Seed />
    </button>
  )
}
