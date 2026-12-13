/**
 * @deprecated It will be removed in the next release, with no replacement.
 */
export const isEmail = (value?: string): boolean => {
  return !!value && /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(value);
};
