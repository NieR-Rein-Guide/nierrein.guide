import type { JSX } from "react";
import { CDN_URL } from "@config/constants";

type StoryEntry = { story: string; image_path: string };

function StoryDivider(): JSX.Element {
  return (
    <div className="story-divider" aria-hidden="true">
      <span className="story-divider__diamond" />
    </div>
  );
}

/**
 * Process raw story HTML into proper paragraphs.
 * Story data uses \n\n as paragraph separators rather than <p> tags.
 * We split on double newlines and wrap each chunk in a <p> to enable
 * drop caps and proper paragraph spacing, while preserving inline HTML.
 */
function processStoryHtml(html: string): string {
  return html
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => `<p>${chunk.replace(/\n/g, "<br>")}</p>`)
    .join("");
}

export function StoryContent({
  stories,
  title,
  subtitle,
}: {
  stories: StoryEntry[];
  title?: string;
  subtitle?: string;
}): JSX.Element {
  return (
    <div className="story-reader">
      {title && <h2 className="story-reader__title">{title}</h2>}
      {subtitle && <p className="story-reader__subtitle">{subtitle}</p>}

      {stories.map(({ story, image_path }, index) => (
        <div key={index}>
          {index > 0 && <StoryDivider />}
          <div className="story-segment">
            {image_path && (
              <img
                className="story-segment__image"
                src={`${CDN_URL}${image_path}`}
                alt={`Story illustration ${index + 1}`}
                loading="lazy"
              />
            )}
            <div
              className="story-segment__text"
              dangerouslySetInnerHTML={{ __html: processStoryHtml(story) }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export { StoryDivider };
