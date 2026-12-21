import type { CSSProperties, ReactNode } from "react";

export type SpreadShowcaseMember = {
  name: string;
  title: string;
  organization?: string;
  photo: string;
  targetX: number;
  targetY: number;
  targetRotate: number;
  layer: number;
  isPrimary?: boolean;
  ctaContent?: ReactNode;
};

export const PeopleSpreadShowcase = ({
  members,
}: {
  members: SpreadShowcaseMember[];
}) => (
  <div className="portrait-fan">
    {members.map((member) => (
      <article
        key={member.name}
        tabIndex={0}
        aria-label={member.name}
        className="portrait"
        data-primary={member.isPrimary}
        style={
          {
            "--offset": member.targetX / 15 + "cqw",
            "--drop": member.targetY / 14 + "cqw",
            "--tilt": member.targetRotate + "deg",
            "--layer": member.layer,
          } as CSSProperties
        }
      >
        <div className="portrait-photo">
          <img
            src={member.photo}
            loading="lazy"
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="portrait-caption">
            <h3 className={member.isPrimary ? "text-2xl" : "text-lg"}>
              {member.name}
            </h3>
            <p className="mt-2 text-sm">{member.title}</p>
            {member.ctaContent && (
              <div className="mt-4">{member.ctaContent}</div>
            )}
          </div>
        </div>
      </article>
    ))}
  </div>
);
