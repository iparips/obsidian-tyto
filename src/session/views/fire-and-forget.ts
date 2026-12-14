// A handler the panel starts and does not wait on. The work reports through
// dispatch and the notices, so there is no promise left for a caller to read;
// this says so once rather than at each attribute.
export const fireAndForget =
  <T extends unknown[]>(handlerFn: (...args: T) => Promise<unknown>) =>
  (...args: T) => {
    void handlerFn(...args)
  }
