import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeader,
  FlexItem,
  FlexLayout,
  H3,
  StackLayout,
  Text,
  useResponsiveProp,
} from "@salt-ds/core";
import { useEffect, useRef, useState } from "react";
import { CloseButton } from "./AnnouncementDialog";
import styles from "./example.module.css";

const exampleImage = "/img/examples/exampleImage4x.png";

interface AnnouncementContent {
  preheader: string;
  header: string;
  subheader?: string;
  body: string;
}

const multiSlideAnnouncementContent: AnnouncementContent[] = [
  {
    preheader: "New feature",
    header: "Trade across markets",
    subheader: "Builder",
    body: "Create your own optimized corporate bond portfolios targeting specific characteristics using a wide range of parameters and constraints including yield, risk, churn, costs and more.",
  },
  {
    preheader: "New feature",
    header: "Seamless trade execution",
    subheader: "Trading",
    body: "Execute trades efficiently across multiple markets with smart routing technology and integrated compliance checks to ensure regulatory adherence.",
  },
  {
    preheader: "New feature",
    header: "Risk management tools",
    subheader: "Protection",
    body: "Monitor and manage risk exposure with advanced analytics, scenario modeling, and automated alerts that keep your portfolio within defined parameters.",
  },
];

export const MultiAnnouncementDialog = () => {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const headingRef = useRef<HTMLSpanElement>(null);
  const navigatedRef = useRef(false);
  const currentSlide = multiSlideAnnouncementContent[activeIndex];
  const isFirst = activeIndex === 0;
  const isLast = activeIndex === multiSlideAnnouncementContent.length - 1;

  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: Focus heading when active slide changes via navigation
  useEffect(() => {
    if (!navigatedRef.current) return;
    navigatedRef.current = false;
    headingRef.current?.focus();
  }, [activeIndex]);

  const handlePrevious = () => {
    if (!isFirst) {
      navigatedRef.current = true;
      setActiveIndex((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    if (!isLast) {
      navigatedRef.current = true;
      setActiveIndex((prev) => prev + 1);
    }
  };

  const goToDashboard = (
    <Button
      key="dashboard"
      sentiment="accented"
      appearance="transparent"
      onClick={() => setOpen(false)}
      style={{ marginInlineEnd: stackActions ? undefined : "auto" }}
    >
      Go to dashboard
    </Button>
  );
  const counter = (
    <Text
      key="count"
      color="secondary"
      style={{
        alignSelf: "center",
        marginInlineEnd: stackActions ? undefined : "var(--salt-spacing-200)",
      }}
    >
      {activeIndex + 1} of {multiSlideAnnouncementContent.length}
    </Text>
  );
  const previous = !isFirst && (
    <Button
      key="previous"
      sentiment="accented"
      appearance="bordered"
      onClick={handlePrevious}
    >
      Previous
    </Button>
  );
  const primary = (
    <Button
      key="next"
      sentiment="accented"
      onClick={isLast ? () => setOpen(false) : handleNext}
    >
      {isLast ? "Try it now" : "Next"}
    </Button>
  );

  return (
    <>
      <Button onClick={() => setOpen(true)}>Announcement Trigger</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogHeader
          preheader={currentSlide.preheader}
          header={
            <span tabIndex={-1} ref={headingRef}>
              {currentSlide.header}
              <span className="salt-visuallyHidden">
                {`, slide ${activeIndex + 1} of ${multiSlideAnnouncementContent.length}`}
              </span>
            </span>
          }
          actions={<CloseButton onClick={() => setOpen(false)} />}
          disableAccent
        />
        <DialogContent>
          <FlexLayout direction={{ xs: "column", sm: "row" }}>
            <FlexItem grow={1} basis="50%" style={{ minWidth: 0 }}>
              <StackLayout gap={1}>
                {currentSlide.subheader && <H3>{currentSlide.subheader}</H3>}
                <Text>{currentSlide.body}</Text>
              </StackLayout>
            </FlexItem>
            <FlexItem
              grow={1}
              basis="50%"
              align="start"
              style={{ minWidth: 0 }}
            >
              <img
                alt=""
                src={exampleImage}
                className={styles.announcementImage}
              />
            </FlexItem>
          </FlexLayout>
        </DialogContent>
        <DialogActions
          style={{ flexDirection: stackActions ? "column" : "row" }}
        >
          {stackActions
            ? [counter, primary, previous, goToDashboard]
            : [goToDashboard, counter, previous, primary]}
        </DialogActions>
      </Dialog>
    </>
  );
};
