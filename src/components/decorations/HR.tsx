import type { JSX } from "react";
export default function HR({ ...props }): JSX.Element {
  return <img src="/border.svg" alt="" {...props} />;
}
