import {
  Table as table,
  TFoot as tfoot,
  TH as th,
  THead as thead,
  TR as tr,
} from "@salt-ds/core";
import { withAnchorHeading } from "./anchorHeading";
import { Code as code } from "./code";
import { Heading2 } from "./h2";
import { Heading3 } from "./h3";
import { Heading4 } from "./h4";
import { Image } from "./image";
import { Link as a } from "./link";
import { Paragraph as p } from "./p";
import { Pre as pre } from "./pre";
import { UnorderedList as ul } from "./ul";

const h2 = withAnchorHeading(Heading2);
const h3 = withAnchorHeading(Heading3);
const h4 = withAnchorHeading(Heading4);

// Render site-only guidance without adding an element to the page.
export { Fragment as SiteOnly } from "react";

export {
  a,
  code,
  h2,
  h3,
  h4,
  Image as img,
  Image,
  p,
  pre,
  table,
  tfoot,
  th,
  thead,
  tr,
  ul,
}; // replace default MDX components
