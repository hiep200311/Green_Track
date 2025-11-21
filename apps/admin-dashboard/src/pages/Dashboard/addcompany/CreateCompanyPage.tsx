import React, { useState } from "react";
import SidebarStepper from "./SidebarStepper";
import Step1BasicInfo from "./Step1BasicInfo";
import Step2Scope1 from "./Step2Scope1";
import Step3Scope23 from "./Step3Scope23";
import Step4Other from "./Step4Other";

const CreateCompanyPage = () => {
  const [step, setStep] = useState(1);

  const next = () => setStep((prev) => prev + 1);
  const prev = () => setStep((prev) => prev - 1);
  const submit = () => alert("Gửi dữ liệu thành công!");

  return (
    <div className="flex gap-6 p-6 bg-gray-50 min-h-screen">
      <SidebarStepper currentStep={step} setStep={setStep} />

      <div className="flex-1">
        {step === 1 && <Step1BasicInfo next={next} />}
        {step === 2 && <Step2Scope1 next={next} prev={prev} />}
        {step === 3 && <Step3Scope23 next={next} prev={prev} />}
        {step === 4 && <Step4Other prev={prev} submit={submit} />}
      </div>
    </div>
  );
};

export default CreateCompanyPage;
