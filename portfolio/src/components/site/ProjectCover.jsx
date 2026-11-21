import Image from "next/image";
import styles from "./ProjectCover.module.css";

// Editorial photo (when the project has one) + an interface sketch drawn in code. A project without a
// cover image gets a typographic cover instead, so nothing ever points at a missing file.
function Mock({ kind }) {
  if (kind === "queue") {
    return (
      <div className={styles.card}>
        <div className={styles.bar}><i /><i /><i /><b style={{ width: "34%" }} /></div>
        {[["FR", 62, true], ["PT", 48], ["EN", 70], ["ES", 40]].map(([lang, width, risk]) => (
          <div className={styles.row} key={lang}>
            <span className={styles.avatar} /><b style={{ width: `${width}%` }} />
            <span className={risk ? `${styles.pill} ${styles.pillAccent}` : styles.pill}>{lang}</span>
          </div>
        ))}
      </div>
    );
  }
  if (kind === "timeline") {
    return (
      <div className={styles.card}>
        <div className={styles.bar}><i /><i /><i /><b style={{ width: "28%" }} /></div>
        <div className={styles.timeline}>
          {[54, 72, 40, 64].map((width, i) => (
            <div className={styles.event} key={width}><span className={i === 3 ? `${styles.node} ${styles.nodeAccent}` : styles.node} /><b style={{ width: `${width}%` }} /></div>
          ))}
        </div>
        <span className={styles.button} />
      </div>
    );
  }
  if (kind === "match") {
    return (
      <div className={styles.card}>
        <div className={styles.bar}><i /><i /><i /><b style={{ width: "30%" }} /></div>
        <div className={styles.row}><b style={{ width: "38%" }} /><span className={`${styles.pill} ${styles.pillAccent}`}>PO</span></div>
        {[64, 52].map((width) => <div className={styles.row} key={width}><span className={styles.avatar} /><b style={{ width: `${width}%` }} /></div>)}
        <div className={styles.row}><span className={styles.ghost} /><span className={styles.button} /></div>
      </div>
    );
  }
  if (kind === "address") {
    return (
      <div className={styles.card}>
        <div className={styles.steps}><span className={styles.stepOn} /><span className={styles.stepOn} /><span /></div>
        <div className={styles.row}><b style={{ width: "72%" }} /></div>
        <div className={styles.row}><b style={{ width: "46%" }} /><span className={`${styles.pill} ${styles.pillAccent}`}>FIX</span></div>
        <div className={styles.row}><span className={styles.ghost} /><span className={styles.button} /></div>
      </div>
    );
  }
  if (kind === "tokens") {
    return (
      <div className={styles.card}>
        <div className={styles.bar}><i /><i /><i /><b style={{ width: "22%" }} /></div>
        <div className={styles.tokens}>
          <span className={styles.aa}>Aa</span>
          <div className={styles.swatches}>{["ink", "ink2", "rule", "surface", "accent", "soft"].map((tone) => <span key={tone} className={styles[`sw_${tone}`]} />)}</div>
        </div>
        <div className={styles.row}><span className={styles.button} /><span className={styles.ghost} /></div>
      </div>
    );
  }
  return (
    <div className={styles.card}>
      <div className={styles.steps}><span className={styles.stepOn} /><span className={styles.stepOn} /><span /></div>
      {[66, 52].map((width) => <div className={styles.row} key={width}><span className={styles.thumb} /><b style={{ width: `${width}%` }} /></div>)}
      <div className={styles.total}><b style={{ width: "30%" }} /><b style={{ width: "18%" }} /></div>
      <span className={styles.button} />
    </div>
  );
}

export function ProjectCover({ project, priority = false, sizes = "(max-width: 760px) 100vw, 60vw" }) {
  const cover = project.cover;
  return (
    <div className={cover ? styles.cover : `${styles.cover} ${styles.typographic}`}>
      {cover
        ? <Image src={cover.src} alt="" fill priority={priority} sizes={sizes} className={styles.photo} />
        : <span className={styles.typo} aria-hidden="true">{project.title}</span>}
      <div className={styles.mockWrap} aria-hidden="true"><Mock kind={project.mock} /></div>
    </div>
  );
}
