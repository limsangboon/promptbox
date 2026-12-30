import React from "react";
import { Back } from "../components/ui";
import PromptForm from "../components/PromptForm";
export default function New() {
  return (
    <div className="single">
      <Back />
      <PromptForm />
    </div>
  );
}
