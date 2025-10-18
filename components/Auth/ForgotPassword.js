// import Modal from "@/components/Modal/Modal";
// import ForgotEmail from "@/components/Auth/ForgotPasswordScreen/ForgotEmail";
// import ResetPassword from "@/components/Auth/ForgotPasswordScreen/ResetPassword";
// import SentEmail from "@/components/Auth/ForgotPasswordScreen/SentEmail";
// import { useState } from "react";

// export default function ForgotPassword({ open, setOpen,onSignInClick,onClickVerify }) {
//   const [step, setStep] = useState(1);
//   const handleClose = () => {


//   return (
//     <Modal show={open} onClose={handleClose} maxWidth="md" modalTitle={null}>
//       <div className="my-4">
//         {step === 1 && <ForgotEmail onNext={() => setStep(2)}  onSignInClick={onSignInClick} onClickVerify={onClickVerify}/>}
//         {step === 2 && (
//           <SentEmail onNext={() => setStep(3)} onBack={() => setStep(1)} />
//         )}
//         {step === 3 && (
//           <ResetPassword
//             onNext={() => alert("complete")}
//             onBack={() => setStep(2)}
//           />
//         )}
//       </div>
//     </Modal>
//   );
// }
