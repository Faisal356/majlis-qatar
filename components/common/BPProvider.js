'use client';
import { ProgressProvider } from "@bprogress/next/app";
const BPProvider = ({ children }) => {
  return (
    <ProgressProvider
      height="2px"
      color="#8A1538"
      options={{ showSpinner: false }}
      shallowRouting
    >
      {children}
    </ProgressProvider>
  );
};

export default BPProvider;