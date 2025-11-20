import React from "react";

interface SidebarStepperProps {
  currentStep: number;
  setStep: (step: number) => void;
}

const steps = [
  { id: 1, title: "Thông tin cơ bản", desc: "Về công ty" },
  { id: 2, title: "Phạm vi 1", desc: "Nguồn khí thải trực tiếp" },
  { id: 3, title: "Phạm vi 2 & 3", desc: "Nguồn khí thải gián tiếp" },
  { id: 4, title: "Khác", desc: "Thông tin khác" },
];

const SidebarStepper: React.FC<SidebarStepperProps> = ({ currentStep, setStep }) => {
  return (
    <div className="w-[260px] bg-white rounded-xl shadow-sm p-4 space-y-3">
      {steps.map((step) => (
        <button
          key={step.id}
          onClick={() => setStep(step.id)}
          className={`flex items-center gap-3 w-full text-left p-4 rounded-xl border transition
            ${currentStep === step.id ? "bg-blue-50 border-blue-300" : "bg-white border-gray-200"}`}
        >
          <div
            className={`h-8 w-8 flex items-center justify-center rounded-full text-sm font-medium
            ${currentStep === step.id ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"}`}
          >
            {step.id}
          </div>

          <div>
            <p className={`font-semibold ${currentStep === step.id ? "text-blue-700" : "text-gray-800"}`}>
              {step.title}
            </p>
            <p className="text-sm text-gray-500">{step.desc}</p>
          </div>
        </button>
      ))}
    </div>
  );
};

export default SidebarStepper;
