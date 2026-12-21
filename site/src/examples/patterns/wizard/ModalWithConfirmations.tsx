import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeader,
  GridItem,
  GridLayout,
  H2,
  StackLayout,
  Step,
  Stepper,
  Text,
  useDialogContext,
} from "@salt-ds/core";
import { SuccessCircleSolidIcon, WarningSolidIcon } from "@salt-ds/icons";
import { useEffect, useRef, useState } from "react";
import { CancelActions } from "./AccountCancelDialog";
import { AccountDetailsContent } from "./AccountDetailsContent";
import { AccountTypeContent } from "./AccountTypeContent";
import { AdditionalInfoContent } from "./AdditionalInfoContent";
import {
  initialFormData,
  stepIds,
  stepValidationSchemas,
  wizardSteps,
} from "./Horizontal";
import { ReviewAccountContent } from "./ReviewAccountContent";
import type { FormContentProps } from "./types";
import { useWizardForm } from "./useWizardForm";
import { getStepStage, validateStep } from "./utils";
import { WizardActions } from "./WizardActions";

function ConfirmationHeading({ children }: { children: string }) {
  // Keep the dialog's title connected when the message replaces DialogHeader.
  const { id, status } = useDialogContext();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (status === "warning") heading.current?.focus();
  }, [status]);

  return (
    <H2 id={id} ref={heading} tabIndex={-1} style={{ margin: 0 }}>
      {children}
    </H2>
  );
}

export const ModalWithConfirmations = () => {
  type WizardState = "form" | "cancel-warning" | "success";
  const [wizardState, setWizardState] = useState<WizardState>("form");
  const [open, setOpen] = useState(false);

  const {
    state: { activeStepIndex, formData, validationsByStep },
    currentStepId,
    updateField,
    nextWithoutValidation,
    previous,
    reset,
    runValidationAndStore,
  } = useWizardForm({
    steps: stepIds,
    initialState: {
      activeStepIndex: 0,
      formData: initialFormData,
      validationsByStep: {},
    },
    validateStep: (stepId, data) =>
      validateStep(stepValidationSchemas, stepId, data),
  });

  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const navigatedRef = useRef(false);

  const isLastStep = activeStepIndex === wizardSteps.length - 1;
  const isFirstStep = activeStepIndex === 0;

  // biome-ignore lint/correctness/useExhaustiveDependencies: Focus the heading when changing steps or resuming the form.
  useEffect(() => {
    if (!navigatedRef.current) return;
    navigatedRef.current = false;
    stepHeadingRef.current?.focus();
  }, [activeStepIndex, wizardState]);

  const openWizard = () => {
    reset();
    setWizardState("form");
    setOpen(true);
  };

  const closeWizard = () => setOpen(false);

  const createAccount = () => setWizardState("success");
  const showCancelWarning = () => setWizardState("cancel-warning");
  const backToForm = () => {
    navigatedRef.current = true;
    setWizardState("form");
  };

  const onOpenChange = (value: boolean) => {
    if (value || wizardState === "success") {
      setOpen(value);
    } else {
      // Let Escape reach both the panel and document before changing the
      // dialog content. Otherwise the same key can also dismiss the warning.
      requestAnimationFrame(
        wizardState === "cancel-warning" ? backToForm : showCancelWarning,
      );
    }
  };

  const handleNext = async () => {
    const { valid } = await runValidationAndStore();
    if (!valid) return;
    if (isLastStep) {
      createAccount();
      return;
    }
    navigatedRef.current = true;
    nextWithoutValidation();
  };

  const handlePrevious = () => {
    navigatedRef.current = true;
    previous();
  };

  const sharedFormProps: FormContentProps = {
    formData,
    handleInputChange: (e) => updateField(e.target.name, e.target.value),
    handleSelectChange: (value, name) => updateField(name, value),
    stepFieldValidation: validationsByStep[currentStepId]?.fields || {},
  };

  const contentByStep = {
    "account-details": <AccountDetailsContent {...sharedFormProps} />,
    "account-type": <AccountTypeContent {...sharedFormProps} />,
    "additional-info": (
      <AdditionalInfoContent {...sharedFormProps} style={{ width: "50%" }} />
    ),
    review: <ReviewAccountContent formData={sharedFormProps.formData} />,
  };

  const wizardStatus =
    wizardState === "cancel-warning"
      ? "warning"
      : wizardState === "success"
        ? "success"
        : undefined;

  return (
    <>
      <Button onClick={openWizard}>Open wizard</Button>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        status={wizardStatus}
        style={{ height: 588 }}
      >
        {(() => {
          switch (wizardState) {
            case "cancel-warning":
              return (
                <>
                  <DialogContent>
                    <GridLayout rows={1} columns={1} style={{ height: "100%" }}>
                      <GridItem
                        horizontalAlignment="center"
                        verticalAlignment="center"
                      >
                        <StackLayout align="center">
                          <WarningSolidIcon
                            size={2}
                            style={{
                              color:
                                "var(--salt-status-warning-foreground-decorative)",
                            }}
                          />
                          <ConfirmationHeading>
                            Are you sure you want to cancel?
                          </ConfirmationHeading>
                          <Text>
                            Any updates you've made so far will be lost after
                            you confirm cancelling.
                          </Text>
                        </StackLayout>
                      </GridItem>
                    </GridLayout>
                  </DialogContent>
                  <CancelActions
                    onContinue={backToForm}
                    onConfirm={closeWizard}
                  />
                </>
              );
            case "success":
              return (
                <>
                  <DialogContent>
                    <GridLayout rows={1} columns={1} style={{ height: "100%" }}>
                      <GridItem
                        horizontalAlignment="center"
                        verticalAlignment="center"
                      >
                        <StackLayout align="center">
                          <SuccessCircleSolidIcon
                            size={2}
                            style={{
                              color:
                                "var(--salt-status-success-foreground-decorative)",
                            }}
                          />
                          <ConfirmationHeading>
                            Account created
                          </ConfirmationHeading>
                          <Text>You can now start using this new account.</Text>
                        </StackLayout>
                      </GridItem>
                    </GridLayout>
                  </DialogContent>
                  <DialogActions>
                    <Button
                      sentiment="accented"
                      onClick={closeWizard}
                      autoFocus
                    >
                      Done
                    </Button>
                  </DialogActions>
                </>
              );
            default:
              return (
                <>
                  <DialogHeader
                    header={
                      <span tabIndex={-1} ref={stepHeadingRef}>
                        {wizardSteps[activeStepIndex].label}
                      </span>
                    }
                    preheader="Create a new account"
                    description={
                      wizardSteps[activeStepIndex].id === "additional-info" &&
                      "All fields are optional"
                    }
                    actions={
                      <Stepper
                        orientation="horizontal"
                        style={{ maxWidth: 300 }}
                      >
                        {wizardSteps.map((step, index) => (
                          <Step
                            key={step.id}
                            label={step.label}
                            status={validationsByStep[step.id]?.status}
                            stage={getStepStage(index, activeStepIndex)}
                            description={
                              "description" in step
                                ? step.description
                                : undefined
                            }
                          />
                        ))}
                      </Stepper>
                    }
                  />

                  <DialogContent>
                    {contentByStep[currentStepId as keyof typeof contentByStep]}
                  </DialogContent>
                  <DialogActions>
                    <WizardActions
                      nextLabel={isLastStep ? "Create" : "Next"}
                      onNext={handleNext}
                      onPrevious={isFirstStep ? undefined : handlePrevious}
                      onCancel={showCancelWarning}
                    />
                  </DialogActions>
                </>
              );
          }
        })()}
      </Dialog>
    </>
  );
};
