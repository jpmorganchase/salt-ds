import { useColorMode } from "@jpmorganchase/mosaic-store";
import { clsx } from "clsx";
import NextImage, { type ImageProps as NextImageProps } from "next/image";
import { type ComponentProps, forwardRef } from "react";
import { useResolveRelativeUrl } from "../../../utils/useResolveRelativeUrl";
import styles from "./Image.module.css";

function isImageDimension(
  value: string | number | undefined,
): value is NextImageProps["width"] {
  return typeof value !== "string" || /^\d+$/.test(value);
}

export function MarkdownImage(props: ComponentProps<"img">) {
  const { src, alt = "", width, height, ref, ...rest } = props;
  // Native images support sources, dimensions and refs that the wrapper doesn't.
  if (
    typeof src !== "string" ||
    !src ||
    ref ||
    rest.srcSet ||
    !isImageDimension(width) ||
    !isImageDimension(height)
  ) {
    return <img {...props} alt={alt} />;
  }

  return <Image {...rest} src={src} alt={alt} width={width} height={height} />;
}

export interface ImageProps extends Omit<NextImageProps, "src"> {
  /**
   * Image source url
   */
  src: string;
  /**
   * Image source url for dark mode.
   */
  srcDark?: string;
  /**
   * Remove extra margin set on the image.
   * Backwards compatiblity approach. Should be removed when all Images not needing this.
   */
  noMargin?: boolean;
}

export const Image = forwardRef<HTMLDivElement, ImageProps>(function Image(
  {
    className,
    src,
    srcDark,
    fill,
    width,
    height,
    alt,
    unoptimized,
    noMargin,
    ...rest
  },
  ref,
) {
  const siteMode = useColorMode();

  const srcToUse = siteMode === "dark" && srcDark ? srcDark : src;

  const resolvedSrc = useResolveRelativeUrl(srcToUse);

  const resolvedSrcToUse =
    srcToUse.match(/^(http[s]?:)?\/{1,2}/) === null ? resolvedSrc : srcToUse;

  return (
    // Can't use `picture` with `src`, it only works with system preference
    <div
      className={clsx(
        styles.root,
        { [styles.withMargin]: !noMargin },
        className,
      )}
      ref={ref}
    >
      {fill || (width && height) ? (
        <NextImage
          alt={alt}
          className={clsx(styles.nextImage)}
          {...rest}
          height={height}
          fill={fill}
          src={resolvedSrcToUse}
          width={width}
          unoptimized={unoptimized}
        />
      ) : (
        <img alt={alt} className={styles.img} src={resolvedSrcToUse} />
      )}
    </div>
  );
});
