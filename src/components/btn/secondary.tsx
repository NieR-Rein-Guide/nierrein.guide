import Link from "next/link";
import Squares from "@components/decorations/Squares";
import classNames from "classnames";

import type { JSX } from "react";

export default function BtnSecondary({
  children = null,
  href = null,
  className = "",
  ...props
}): JSX.Element {
  const classes = classNames("btn-secondary flex relative", className);
  const ButtonContent = (
    <>
      {children}

      <Squares />
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {ButtonContent}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {ButtonContent}
    </button>
  );
}
