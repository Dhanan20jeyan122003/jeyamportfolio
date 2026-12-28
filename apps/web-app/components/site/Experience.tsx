import Image from "next/image";
import SplitWords from "./SplitWords";
import { EXPERIENCE } from "@/lib/portfolioData";

/** About / experience: tilting profile photo + timeline whose line fills as you scroll (see SiteEffects). */
export default function Experience() {
  return (
    <section className="about" id="about" data-offscreen>
      <div className="photo-wrap" data-reveal>
        <div className="photo" data-tilt="14" data-cursor="Hi!">
          <div className="deco" />
          <div className="frame">
            <span className="initials">DM</span>
            <Image
              src="/profile.png"
              alt="Dhananjeyan M — Junior Software Engineer & AI Engineer"
              width={340}
              height={425}
              sizes="(max-width: 980px) 320px, 340px"
            />
          </div>
          <div className="tag-hire">★ Available for hire</div>
          <div className="tag-loc"><i />India (IST) • Remote</div>
        </div>
      </div>

      <div>
        <div className="split" data-reveal>
          <span className="pill"><i />experience</span>
          <h2 className="sec-h2"><SplitWords text="Where I've been *building* things." /></h2>
        </div>

        <div className="timeline" id="timeline">
          <div className="track" />
          <div className="fill" id="tfill" />
          {EXPERIENCE.map((job, i) => (
            <article className="job" data-reveal key={job.role}>
              <div className="n">{String(i + 1).padStart(2, "0")}</div>
              <div>
                <h3>{job.role} — <span>{job.company}</span></h3>
                <div className="when">
                  {job.when}
                  {job.current && <span className="now"><i />current</span>}
                </div>
                <p>{job.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
