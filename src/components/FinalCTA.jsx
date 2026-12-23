import LandingIcon from './LandingIcon'

export default function FinalCTA({ onPreReg }) {
  return (
    <section className="fit-final" aria-labelledby="fit-final-title">
      <div className="fit-shell">
        <div className="fit-final-wrap" data-fit-reveal>
          <img src="/favicon.png?v=3" alt="" width="360" height="360" loading="lazy" />
          <div className="fit-final-content">
            <h2 className="fit-display" id="fit-final-title">Ready for your<br /> next session?</h2>
            <p>Join the list and get notified when FitNyx launches on iOS and Android.</p>
            <button className="fit-button fit-button--primary" type="button" onClick={onPreReg}>Get early access <LandingIcon name="diagonal" size={17} /></button>
          </div>
        </div>
      </div>
    </section>
  )
}
